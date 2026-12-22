---
description: Создать post-mortem в `docs/45 - Engineering Workflow/post-mortems/YYYY-MM-DD-<slug>.md` — разбор инцидента.
argument-hint: [slug]
---

Создай новый **post-mortem** — разбор инцидента: что сломалось, как узнали, что сделали, как не допустить снова.

**Отличие от других жанров:**
- **Post-mortem** — «что сломалось в проде, разбор incident» (здесь)
- **Runbook** — «как сделать X», воспроизводимо (`/new-runbook`)
- **Session log** — рабочая сессия с ассистентом (`/log`)

Аргумент: $ARGUMENTS

## Процедура

### 1. Определи slug

- Если аргумент передан — используй его (lowercase, kebab-case, короткий: `deploy-failure`, `nginx-cert-expired`, `pb-rebuild-stuck`)
- Если не передан — спроси. Slug описывает **событие**, не компонент

```bash
SLUG="$1"
DATE=$(date +%Y-%m-%d)
mkdir -p "docs/45 - Engineering Workflow/post-mortems"
TARGET="docs/45 - Engineering Workflow/post-mortems/${DATE}-${SLUG}.md"
if [[ -f "$TARGET" ]]; then
  echo "❌ Post-mortem уже существует: $TARGET"
  exit 1
fi
```

### 2. Создай файл с frontmatter

```yaml
---
title: <Описание инцидента 1 строкой>
date: YYYY-MM-DD
severity: sev1 | sev2 | sev3
duration: <N минут/часов>
impact: <кого затронуло>
rootCause: <coarse — одной фразой; детали ниже>
---
```

### 3. Структура post-mortem (Google SRE canonical)

Обязательные секции:
- **TL;DR** — 2-3 предложения summary
- **Timeline** — timestamps + what happened
- **Impact** — кто и как пострадал
- **Root cause** — глубокий 5-whys
- **What went well** — что сработало
- **What went wrong** — что не сработало
- **Action items** — чекбоксы с owner'ом и дедлайном:
  - Immediate (fix прямо сейчас)
  - Short-term (prevent recurrence)
  - Long-term (architectural)
- **Lessons learned**

### 4. Blameless rule

Post-mortem **blameless** — фокус на системные причины, не на людей.

### 5. Не коммить

Через `/commit`.

## Follow-ups после post-mortem

- Action items → в Dashboard `docs/00 - Indexes/Dashboard.md`
- Если выявлен паттерн — обновить runbook (`/new-runbook` или edit)
- Если root cause = architectural → создать ADR (`/new-adr`)

## Redaction

Чувствительная информация (IP-адреса, credentials, tokens) → заменять на `████`.
Настоящие значения хранить в `.vault-private/`.
