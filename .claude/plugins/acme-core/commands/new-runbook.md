---
description: Создать runbook в `docs/45 - Engineering Workflow/runbooks/<action>.md` — пошаговая инструкция для операции.
argument-hint: [action-slug]
---

Создай новый **runbook** — пошаговая инструкция для операции (деплой, SSL-ротация, восстановление, PocketBase backup, etc.).

**Отличие от других жанров:**
- **Runbook** — «как сделать X в проде», воспроизводимо, с precondition/rollback
- **Post-mortem** — «что сломалось, разбор инцидента» (`/new-postmortem`)
- **ADR** — «почему именно так» (не как)

Аргумент: $ARGUMENTS

## Процедура

### 1. Определи slug

- Если аргумент передан — используй его (lowercase, kebab-case, verb-phrase: `deploy-site`, `rotate-ssl-cert`, `restore-pb-backup`, `rebuild-static`)
- Если не передан — спроси.

```bash
SLUG="$1"
mkdir -p "docs/45 - Engineering Workflow/runbooks"
TARGET="docs/45 - Engineering Workflow/runbooks/${SLUG}.md"
if [[ -f "$TARGET" ]]; then
  echo "❌ Runbook уже существует: $TARGET"
  exit 1
fi
```

### 2. Создай файл с frontmatter

```yaml
---
title: <Human-readable название>
audience: ops | dev | admin
estimatedTime: <N минут/часов>
prerequisites: [<список>]
reversibility: easy | hard | irreversible
---
```

### 3. Структура runbook'а

Обязательные секции:
- **Что это** — одной строкой что эта операция делает
- **Prerequisites** — что должно быть готово ДО старта
- **Шаги** — нумерованный список, конкретные команды / клики
- **Verification** — как убедиться что получилось (команда + ожидаемый output)
- **Rollback** — как откатить если пошло не так
- **Known issues** — opt. если есть типичные ошибки

### 4. Redaction

IP-адреса → `████`, credentials → `████`. Реальные значения — в `.vault-private/secrets.md`.

### 5. Не коммить

Пользователь делает commit сам через `/commit`.

## Контекст istok

Типичные runbooks для этого проекта:
- `deploy-site` — деплой статики через GHCR + compose на сервер
- `restore-pb-backup` — восстановление PocketBase из backup (Phase 2+)
- `renew-ssl-cert` — обновление Let's Encrypt
- `rebuild-static` — ручной trigger пересборки статики

## См. также

- `/new-postmortem <slug>` — если runbook становится результатом инцидента
- `docs/45 - Engineering Workflow/` — соседние документы
- `infra/` — docker-compose, nginx-конфиги как reference
