---
name: session-log
description: Session log в конце сессии с реальной работой. Создаёт public cleaned версию в `docs/70 - Meetings & Logs/sessions/` + опциональную private raw версию в `.private-vault/meetings/`. Триггеры — «зафиксируй сессию», «session log», «что делали», «продвижение», «итог дня», «зафиксируй прогресс», «/log», завершение продуктивной сессии с коммитами/изменениями.
---

# Skill: Session Log

> Формат файла: этот skill хранится как плоский `.md`. Папочный формат
> `skills/<name>/SKILL.md` тоже поддерживается Claude Code — выбери любой.

## Когда создавать session log

В конце сессии, если были **реальные изменения**:

- Коммиты в git.
- Создание/изменение файлов в `docs/` или коде.
- Архитектурные решения (новый ADR / Spec / Domain Doc).
- Принятые бизнес-решения (например, ratify ADR, изменение scope).

**Не создавать** при чисто исследовательских сессиях (только чтение, поиск) — если ничего не изменено и не решено.

## Где создавать — двухсторонний flow

**Default: public cleaned в `docs/70 - Meetings & Logs/sessions/`** (без креденшиалов / IP / PII).

**Опционально private raw в `.private-vault/meetings/`** если в сессии были чувствительные детали:
- Реальные IP-адреса, credentials, tokens
- Client-specific информация под NDA
- Internal reasoning / будущие стратегии

**Правило:** public всегда создаётся первым (это default destination для `/log`). Private — только по сигналу «тут есть чувствительное» или explicit запросу пользователя.

### Public path format

`docs/70 - Meetings & Logs/sessions/YYYY-MM-DD HH-MM <slug>.md`

Space-separated, не folder-per-doc.

### Private path format

`.private-vault/meetings/YYYY-MM-DD-<slug>/YYYY-MM-DD-<slug>.md`

Folder-per-session (может иметь attachments) с kebab-case slug.

### Author detection

```bash
GIT_USER=$(git config user.name 2>/dev/null)
case "$GIT_USER" in
  *uladzimir*) AUTHOR=vladimir ;;
  *) AUTHOR=vladimir ;;  # fallback — solo project
esac
```

Override явно если pair-programming: `AUTHOR=joint`.

Формат имени файла — с датой и временем **начала** сессии (не текущей).

## Шаблон

Берётся из `docs/80 - Templates/session-log.md`. Если отсутствует — heuristic из существующих sessions в `docs/70 - Meetings & Logs/sessions/`.

```markdown
---
date: YYYY-MM-DD
time: HH:mm
type: session-log
topic: 'Краткая тема 1 предложением'
tags: [session, claude-code, <модуль>]
---

# Сессия Claude Code — YYYY-MM-DD HH:mm

## Что обсуждали

- Пункт 1 (что решали)
- Пункт 2

## Решения принятые

- Решение 1
- Решение 2

## Изменения в коде

- `file/path.tsx` — что изменилось
- Новые файлы: `...`
- Новые ADR: `...`
- Коммиты: `hash (первые 7) — commit message`

## Следующие шаги

1. Что ещё нужно сделать
2. Вопросы, требующие ответа заказчика
3. Открытые задачи

## Связанные

- [[Dashboard]] — общий статус
- [[Sprint]] — где прописан план
- [[предыдущий session log]] — предыдущая сессия
```

## Procedure (двухсторонний)

### Шаг 1. Собрать факты сессии

```bash
# Коммиты за сессию (с момента её начала)
git log --oneline --since="<session-start>"

# Изменённые файлы
git status --short

# Активная ветка
git branch --show-current
```

### Шаг 2. Создать public cleaned

```bash
STAMP=$(date +"%Y-%m-%d %H-%M")
SLUG="<kebab-slug из темы сессии>"
TARGET="docs/70 - Meetings & Logs/sessions/$STAMP $SLUG.md"
# Копируем template и заполняем
cp "docs/80 - Templates/session-log.md" "$TARGET" 2>/dev/null || touch "$TARGET"
```

Заполнить все секции. **Redact credentials** через skill `redaction` если нужно.

### Шаг 3. (Опционально) создать private raw

Только если в сессии были чувствительные детали:

```bash
DATE=$(date +"%Y-%m-%d")
PRIV_DIR=".private-vault/meetings/$DATE-$SLUG"
mkdir -p "$PRIV_DIR"
# Копировать public версию + добавить sensitive detail
cp "$TARGET" "$PRIV_DIR/$DATE-$SLUG.md"
# Append private section с real IPs / credentials / client-specific
```

### Шаг 4. Sync indexes

- Прочитать `docs/00 - Indexes/Dashboard.md` — есть ли значимые новые ADR / изменения current focus
- Прочитать `docs/00 - Indexes/Sprint.md` — какие задачи можно отметить `[x]` done, какие продвинулись `[~]`
- Если ADR lifecycle менялся — предложить `/index-adr` для регенерации `INDEX.md`

### Шаг 5. НЕ коммить

Пользователь сам через `/commit`.

## Связанное с другими skills

- `redaction` — очистка credentials перед public версией
- `knowledge-graph` — секция «Связанные» в конце log'а
- `docs-writing` — formatting conventions

## Antipatterns

- ❌ **Создание session-log при read-only сессии** — если не было изменений, не создавать
- ❌ **Default private only** — public cleaned всегда первый, private опционален
- ❌ **Folder-per-doc для public sessions** — public используют flat `YYYY-MM-DD HH-MM <slug>.md`
- ❌ **Копирование session-log раз в день** — одна сессия = один log; если новая сессия в тот же день, новый timestamp
