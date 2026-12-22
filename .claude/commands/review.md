---
description: Process-observer — outside view на разработку: decision hygiene, promise tracking, risks, memory drift, senior-questions.
---

Запусти process-review текущего состояния разработки и (опц.) сохрани в `docs/97 - Reports/`.

Это **не code-review PR** и **не sprint-status**. Это взгляд со стороны на **процесс**:
какие решения висят без движения, что обещали но не сделали, где накапливается риск.

## 5 срезов

### 1. Decision hygiene — ADR drift

Цель: ловить решения «в подвешенном состоянии».

- Сканировать `docs/40 - Architecture/42 - ADR/ADR-*.md` — frontmatter `status`
- Группировать: `proposed` / `accepted` / `executed` / `superseded` / `deprecated`
- Для `proposed`: сколько дней висит, есть ли активность за последние 7 дней
- Решения упомянутые в session logs но НЕ оформленные как ADR

Output: список «застрявших» решений + рекомендация.

### 2. Promise tracking — что обещали vs сделали

Цель: ловить scope creep и забытые обещания.

- Сканировать последние 5-10 session logs (`docs/70 - Meetings & Logs/`) на «следующий шаг» / «TODO»
- Сканировать ADR § «Последствия» — закрыты или висят?
- Сравнивать с реальным `git log` за период

Output: «обещали X — статус Y» табличка: ✓ done / 🔁 in-progress / 🟡 deferred / ⚠ silently-dropped.

### 3. Risk accumulation

Цель: пред-flag потенциальные проблемы.

- `git branch --sort=-committerdate` — ветки старше 7 дней
- `grep -rn "TODO\|FIXME\|XXX" --include="*.ts" --include="*.tsx" --include="*.md"` — TODO в коде
- Анти-паттерны в коммитах: `--no-verify`, revert-цепочки
- `bun run build` проходит?

Output: ranked list рисков с severity (🔴 P0 / 🟡 P1 / 🟢 watch) и конкретное действие.

### 4. Outside-perspective questions (3-5)

Цель: ловить blind spots — то что senior-reviewer спросил бы.

- Прочитать summary последних 3 коммитов / ADR
- Сформулировать 3-5 «не очевидных» вопросов, например:
  - «Где тесты на X?»
  - «NEXT_PUBLIC_LEAD_ENDPOINT всё ещё заглушка — когда реальный?»
  - «Что если PocketBase нестабилен при rebuild-webhook?»

Output: numbered list «вопрос → почему → предложение».

### 5. Memory hygiene (опц.)

- Прочитать `~/.claude/projects/-Users-vladimirmazyrec-Projects-istok/memory/MEMORY.md`
- Для каждой записи: файл существует? Содержание актуально?
- Session logs за 7 дней содержат memory-update — внесено или ещё нет?

Output: список stale entries + предложения новых memories.

## Структура отчёта

Если сохраняешь как отчёт — в `docs/97 - Reports/`:

```bash
SLUG="$(date +%Y-%m-%d)-process-review"
mkdir -p "docs/97 - Reports/$SLUG"
TARGET="docs/97 - Reports/$SLUG/$SLUG.md"
```

Скелет:
```markdown
---
title: Process review YYYY-MM-DD
date: YYYY-MM-DD
tags: [report, process-review]
---

# Process Review YYYY-MM-DD

## TL;DR
3-5 главных сигналов с severity-маркером.

## 1. Decision hygiene
## 2. Promise tracking
## 3. Risk accumulation
## 4. Outside-perspective questions
## 5. Memory hygiene

## Сводка действий
Numbered list: кто / что / срочность.
```

## Важно

- Не делать code-review — для этого `code-reviewer` subagent
- Не коммитить отчёт автоматически — пользователь решает
- НЕ обновлять memory автоматически — только предлагать
- Не выдумывать факты — если что-то не нашёл, явно «не нашёл»
