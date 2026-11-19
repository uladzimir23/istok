---
title: ADR-013 — Hostfly Dedicated VPS (migration from agency server)
description: Инфраструктура istokmebel.by переезжает с общего сервера агентства SYNC (ADR-009, 89.169.54.11) на выделенный VPS клиента на Hostfly (189.74.113.102). Стек и CI/CD-пайплайн не меняются.
order: 13
status: proposed
date: 2026-11-19
supersedes: ADR-009
---

# ADR-013 — Hostfly Dedicated VPS (migration from agency server)

> Supersedes [[ADR-009 Hetzner Agency Server Hosting]].
> Пайплайн GHCR + compose + nginx:alpine остаётся без изменений;
> меняется только целевой сервер.

## Контекст

ADR-009 разместил istok на общем сервере агентства SYNC (Hetzner, 89.169.54.11) по принципу
«переиспользуем готовую инфру»: не было смысла поднимать VPS под один сайт. С тех пор
ситуация изменилась:

- **Клиент (ООО «Элис») получил собственный VPS** на Hostfly (ООО «Суппорт чейн», счёт
  #185345 от 19.11.2026). CloudVPS-1, Ubuntu 24.04 LTS, 14-дневный триал до ~03.12.2026,
  далее 356,29 BYN/год. Плательщик — ООО «Элис», УНП 500320745.
- **Phase 2 активирована** (ADR-010): PocketBase + перестройка по webhook. Хранить
  `pb_data` на сервере агентства — риск: данные клиента на инфре агентства, зависимость
  от продления договора с агентством.
- **DNS-cutover завершён** (2026-09-18): `istokmebel.by` уже указывает на 89.169.54.11.
  Следующая смена DNS — переключение apex → 189.74.113.102.
- **Порты 3008/3009/8093 на сервере агентства** зафиксированы в документации
  `sync-agency-server`. На новом сервере те же порты свободны (сервер чистый), конфликтов нет.

## Варианты

### A. Остаться на сервере агентства (ADR-009)

- Плюсы: ноль новых операций; CI/CD уже настроен; SSL выпущен.
- Минусы: данные клиента (PocketBase `pb_data`) на инфре агентства; ОВП при смене агентства;
  стоимость сервера в счёт агентства, а не прямой платёж клиента.

### B. Перенос на выделенный Hostfly VPS (выбранный)

- Плюсы: клиент владеет инфрой напрямую (счёт оплачен ООО «Элис»); `pb_data` на сервере
  клиента; независимость от агентства; одинаковый стек — те же `infra/`, те же конфиги, тот
  же пайплайн (меняется только host в `deploy.yml`); Hostfly RB → лучшая latency для BY-трафика.
- Минусы: нужно провизионировать сервер с нуля (~1–2 часа по готовому runbook'у);
  одноразовая миграция `pb_data` с 89.169.54.11.

### C. Vercel или другой managed PaaS

- Не рассматривается: несовместим с PocketBase (requires persistent storage);
  ADR-005 зафиксировал static export; паттерн GHCR+compose уже проверен.

## Решение

Переносим на **B. Hostfly VPS 189.74.113.102**.

Стек остаётся **идентичным ADR-009**:
- `nginx:alpine` раздаёт static export сайта (порт 3008).
- Vite SPA админки (порт 3009).
- PocketBase 0.25.9 (порт 8093).
- Host-nginx с reverse proxy на каждый домен.
- Образы из GHCR, deploy через `ssh-action compose pull && up -d`.

Единственные изменения в коде:
1. `deploy.yml` — `host: 189.74.113.102` (было `89.169.54.11`).
2. GitHub secret `DEPLOY_SSH_KEY` — ключ от нового сервера (пользователь `deploy`).
3. Комментарии в `infra/nginx/*.conf` — обновить IP.

Перестройка nginx-конфигов на сервере не нужна: файлы из `infra/nginx/` копируются
как есть, все `proxy_pass` ссылаются на `127.0.0.1:PORT` (не на внешний IP).

## Последствия

**Что делаем (runbook):**

Подробный runbook — `docs/45 - Engineering Workflow/Migration runbook SYNC → Hostfly.md`.

Кратко: провизион сервера → nginx + Docker → certbot → compose up → PB-данные мигрируем
→ меняем host в deploy.yml + secret → push → CI деплоит на новый сервер → DNS cutover.

**Что НЕ делаем:**

- Не меняем стек, Dockerfile, образы, `infra/docker-compose.yml`.
- Не поднимаем ничего нового: это перенос 1-в-1.
- Не меняем порты (3008/3009/8093 — те же).
- Не удаляем стек с агентского сервера сразу: держим 48ч после DNS-cutover для отката.

**Обратимость:**

Вернуться на 89.169.54.11 — поменять host в `deploy.yml`, переключить secret,
DNS cutover обратно. Занимает < 30 минут + TTL DNS.

**Кто затронут:**

- Разработка — изменить host + secret; пайплайн CI/CD без изменений.
- DevOps — разово провизионировать VPS по runbook'у.
- Бизнес — downtime ~0: DNS cutover с TTL 300, старый сервер стоит параллельно.

## Имплементация

- [ ] Провизион Hostfly VPS (см. runbook)
- [ ] `deploy.yml` — сменить host + username
- [ ] GitHub secret `DEPLOY_SSH_KEY` — ключ deploy-пользователя нового сервера
- [ ] Push → CI деплоит на 189.74.113.102
- [ ] Smoke-test по IP / `new.istokmebel.by`
- [ ] DNS cutover: istokmebel.by + www + new + admin → 189.74.113.102
- [ ] SSL: certbot на новом сервере
- [ ] Удалить стек с 89.169.54.11 через 48ч после cutover
- [ ] Обновить ADR-009 → `superseded by ADR-013`

## Связанные

- [[ADR-009 Hetzner Agency Server Hosting]] — superseded этим ADR.
- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — `pb_data` теперь на сервере клиента.
- [[ADR-012 Monorepo apps-packages Bun Workspaces]] — структура репо не меняется.
- `docs/45 - Engineering Workflow/Migration runbook SYNC → Hostfly.md` — детальный checklist.
- `.vault-private/secrets.md` — SSH, SMS.by и PB credentials.
