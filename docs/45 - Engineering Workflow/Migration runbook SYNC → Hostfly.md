---
title: Migration runbook — SYNC agency server → Hostfly VPS
description: Пошаговый checklist переноса istok с 89.169.54.11 на 189.74.113.102 (Hostfly). Нулевой downtime через параллельный запуск + DNS cutover с TTL 300.
---

# Migration runbook: SYNC → Hostfly

**Откуда:** 89.169.54.11 (SYNC agency, Hetzner)
**Куда:** 189.74.113.102 (Hostfly, CloudVPS-1, Ubuntu 24.04 LTS)
**Триал заканчивается:** ~2026-12-03 (14 дней с 2026-11-19)
**Целевой downtime:** ~0 (DNS TTL 300 + параллельный запуск)

---

## Фаза 1 — Провизион нового сервера

```bash
ssh root@189.74.113.102   # пароль из vault (сменить сразу)
```

### 1.1 Базовое hardening

```bash
# Смена root-пароля
passwd

# Обновление системы
apt update && apt upgrade -y

# Создать deploy-пользователя (CI деплоит через него)
useradd -m -s /bin/bash deploy
mkdir -p /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
# Добавить SSH-ключ из GitHub (или сгенерировать новую пару)
# ssh-keygen -t ed25519 -C "deploy@istokmebel.by" -f /tmp/istok-deploy
# cat /tmp/istok-deploy.pub >> /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
chown -R deploy:deploy /home/deploy/.ssh

# Запретить root-вход по паролю
sed -i 's/#PermitRootLogin.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
systemctl reload sshd
```

### 1.2 UFW (firewall)

```bash
apt install ufw -y
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
ufw status
```

### 1.3 Docker

```bash
# Официальный скрипт Docker для Ubuntu 24.04
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy
# Проверить: docker --version, docker compose version
```

### 1.4 Nginx + Certbot

```bash
apt install nginx certbot python3-certbot-nginx -y
systemctl enable nginx
systemctl start nginx
```

---

## Фаза 2 — Nginx vhosts на новом сервере

Копируем конфиги из `infra/nginx/` репо на новый сервер:

```bash
# С локальной машины разработчика:
scp infra/nginx/istokmebel.by.conf      root@189.74.113.102:/etc/nginx/sites-available/
scp infra/nginx/new.istokmebel.by.conf  root@189.74.113.102:/etc/nginx/sites-available/
scp infra/nginx/admin.istokmebel.by.conf root@189.74.113.102:/etc/nginx/sites-available/

# На сервере:
ln -sf /etc/nginx/sites-available/istokmebel.by.conf      /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/new.istokmebel.by.conf   /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/admin.istokmebel.by.conf /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default   # убрать дефолтный vhost

nginx -t && systemctl reload nginx
```

> На этом этапе DNS ещё указывает на старый сервер. Vhosts на новом — просто ждут.
> Certbot ещё не запускаем (нужен реальный DNS для ACME).

---

## Фаза 3 — Docker Compose + образы

### 3.1 Создать /opt/istok на новом сервере

```bash
mkdir -p /opt/istok
# Копируем infra/docker-compose.yml:
scp infra/docker-compose.yml root@189.74.113.102:/opt/istok/docker-compose.yml
chown -R deploy:deploy /opt/istok
```

### 3.2 Первый docker pull вручную (до CI)

```bash
# На сервере, от deploy-пользователя:
# GHCR_TOKEN — личный PAT (read:packages) или передать вручную
echo "$GHCR_TOKEN" | docker login ghcr.io -u uladzimir23 --password-stdin
cd /opt/istok
docker compose pull
docker compose up -d
docker compose ps
```

> Образы тянутся из GHCR — это последние задеплоенные с GitHub Actions.
> Если образов нет → сначала сделать push из репо вручную через `workflow_dispatch`.

### 3.3 Smoke-test по IP

```bash
# Прямой запрос к сайту через IP (nginx проксирует на порт 3008):
curl -s -o /dev/null -w "%{http_code}" http://189.74.113.102/
# Ожидается 200 или 301 (nginx redirect http→https до SSL)
```

---

## Фаза 4 — Миграция PocketBase данных

> Только если PocketBase уже содержит данные на старом сервере.

```bash
# 1. Снять бэкап с СТАРОГО сервера:
ssh deploy@89.169.54.11
docker cp istok-pb:/pb/pb_data /tmp/istok-pb-backup-$(date +%Y%m%d)
# Скачать архив:
# exit, затем:
scp -r deploy@89.169.54.11:/tmp/istok-pb-backup-* ./tmp-pb-backup/

# 2. Залить на НОВЫЙ сервер:
scp -r ./tmp-pb-backup/ root@189.74.113.102:/tmp/

# 3. На новом сервере — остановить pb, залить данные, стартовать:
ssh root@189.74.113.102
docker stop istok-pb
docker cp /tmp/istok-pb-backup-*/. istok-pb:/pb/pb_data/
docker start istok-pb
docker logs -f istok-pb --tail 20   # убедиться, что стартовал без ошибок
```

---

## Фаза 5 — Обновить CI/CD

### 5.1 deploy.yml

В файле `.github/workflows/deploy.yml` изменить:

```yaml
# Было:
host: 89.169.54.11
username: deploy

# Стало:
host: ${{ secrets.DEPLOY_HOST }}   # или хардкод 189.74.113.102
username: deploy
```

Рекомендую вынести host в секрет `DEPLOY_HOST` — проще менять без коммита.

### 5.2 GitHub Secrets

В настройках репо `istok` → Settings → Secrets → Actions:
- `DEPLOY_SSH_KEY` — приватный ключ deploy-пользователя **нового** сервера
- `DEPLOY_HOST` — `189.74.113.102` (опционально, если вынесли в секрет)

### 5.3 Тест деплоя

```bash
# В GitHub UI: Actions → Deploy → Run workflow (workflow_dispatch)
# Или:
git commit --allow-empty -m "chore: test deploy to Hostfly"
git push
```

Следить за Actions → убедиться, что деплой прошёл на новый сервер.

---

## Фаза 6 — DNS cutover

### 6.1 Подготовка (за ~1 час до переключения)

Снизить TTL A-записей в hoster.by панели до 300 (если ещё не снижен).

### 6.2 Переключение (hoster.by DNS-панель)

| Запись | Тип | Было | Стало |
|--------|-----|------|-------|
| istokmebel.by | A | 89.169.54.11 | 189.74.113.102 |
| www | A | 89.169.54.11 | 189.74.113.102 |
| new | A | 89.169.54.11 | 189.74.113.102 |
| admin | A | 89.169.54.11 | 189.74.113.102 |

### 6.3 Мониторинг распространения

```bash
watch -n 5 "dig +short istokmebel.by @1.1.1.1"
# Когда вернёт 189.74.113.102 — DNS распространился
```

---

## Фаза 7 — SSL на новом сервере

После DNS cutover (DNS указывает на 189.74.113.102):

```bash
ssh root@189.74.113.102
certbot --nginx \
  -d istokmebel.by -d www.istokmebel.by \
  -d new.istokmebel.by \
  -d admin.istokmebel.by \
  --non-interactive --agree-tos \
  -m lihoi.maksim@gmail.com \
  --redirect

nginx -t && systemctl reload nginx
```

Certbot сам перепишет конфиги: добавит 443-блоки, автоматический redirect http→https,
www→apex.

---

## Фаза 8 — Проверка и завершение

```bash
# Финальный smoke-test
curl -s -o /dev/null -w "%{http_code}" https://istokmebel.by/        # 200
curl -s -o /dev/null -w "%{http_code}" https://www.istokmebel.by/    # 301 → apex
curl -s -o /dev/null -w "%{http_code}" https://new.istokmebel.by/    # 200
curl -s -o /dev/null -w "%{http_code}" https://admin.istokmebel.by/  # 200 (или 301)
```

Через 48 часов после cutover:
1. Удалить стек с агентского сервера:
   ```bash
   ssh deploy@89.169.54.11
   cd /opt/istok && docker compose down
   docker image prune -f
   ```
2. Уведомить в sync-agency-server Dashboard: istok → free port 3008/3009/8093.
3. Обновить ADR-009 → статус `superseded by ADR-013`.

---

## Checklist итого

- [ ] Фаза 1: провизион (hardening, UFW, Docker, nginx, certbot)
- [ ] Фаза 2: nginx vhosts скопированы и включены
- [ ] Фаза 3: compose up, smoke-test по IP
- [ ] Фаза 4: pb_data мигрирована (если нужно)
- [ ] Фаза 5: deploy.yml + GitHub secrets обновлены, CI деплоит на новый сервер
- [ ] Фаза 6: DNS cutover (hoster.by)
- [ ] Фаза 7: certbot SSL на новом сервере
- [ ] Фаза 8: финальный smoke-test, старый стек снят через 48ч
