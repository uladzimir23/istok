---
name: docs-writing
description: Правила написания документации проекта. Vault — pure markdown (Johnny Decimal + wiki/markdown links). Применяется при создании / правке любого `.md` в `docs/`, `CLAUDE.md`, `README.md`. Цель — чтобы любой документ читался без раскрутки контекста.
---

# Skill: Documentation Writing

> Формат файла: плоский `.md`. Папочный формат `skills/docs-writing/SKILL.md`
> тоже поддерживается Claude Code.

## Формат файла

```markdown
---
title: Audit — 2026-06-11 — competitors-audit
description: Аудит конкурентов по нише
date: 2026-06-11
author: <автор> + Claude Opus
type: report
tags: [audit, competitors]
status: final
---

# Audit — 2026-06-11 — competitors-audit

TL;DR — 1-3 предложения. Если читатель дальше не пойдёт, должен вынести главное.

## Далее по секциям
```

### Обязательные frontmatter-поля

- `title` — заголовок (для cross-links, Obsidian, PDF cover).
- `description` — однострочное summary.

### Опциональные

- `date`, `author`, `type`, `tags`, `status` (`draft` / `in-review` / `final`).
- Для отчётов под PDF — добавить `subtitle:` (рендерится под title на cover page).

## Johnny Decimal структура (типовая)

```
docs/
├── 00 - Indexes/              ← Dashboard, Sprint
├── 10 - Brief & Requirements/ ← что строим, ICP, scope
├── 20 - Audit/                ← аудиты (конкуренты, code review)
├── 30 - SEO/
├── 35 - Design Reviews/
├── 40 - Architecture/
│   ├── 42 - ADR/              ← Architecture Decision Records
│   ├── Contracts/             ← контракты бэкенда (openapi и т.п.)
│   └── <Integration>/         ← гайды интеграции
├── 45 - Engineering Workflow/
├── 50 - Specs/                ← спецификации фич
├── 60 - Content/              ← копи, i18n
├── 65 - Brand/                ← identity, voice
├── 70 - Meetings & Logs/      ← session logs
├── 80 - Templates/            ← spec.md, adr.md, session-log.md, report.md
├── 90 - Ideas & Backlog/Inbox/
├── 95 - Attachments/          ← PDF, скриншоты
└── 97 - Reports/              ← финальные отчёты
```

Полная карта — `docs/README.md`.

## Ссылки между документами

Используем **markdown-ссылки с относительным путём** (URL-encoded для пробелов и em-dash) — они работают везде:

```markdown
[ADR-001 — Stack & scaffolding](../40%20-%20Architecture/42%20-%20ADR/ADR-001%20%E2%80%94%20Stack%20%26%20scaffolding.md)
[Brief 01](../10%20-%20Brief%20%26%20Requirements/01%20-%20Brief.md)
[Dashboard](../00%20-%20Indexes/Dashboard.md)
```

Если документ открывается в Obsidian — wiki-links тоже работают (`[[ADR-001 — Stack & scaffolding]]`), но markdown-link универсальнее.

Конкретные правила связывания — см. skill [knowledge-graph](knowledge-graph.md).

## Markdown — что используем активно

### Callouts (GitHub-style)

```markdown
> [!note]
> Заметка на полях.

> [!warning]
> Важное предупреждение.

> [!danger]
> Критическая проблема.

> [!success]
> Подтверждённый факт.

> [!info]
> Контекст / цитата.
```

Obsidian рендерит с цветами; GitHub — с уникальными иконками.

### Tables — для structured comparisons

```markdown
| Что  | Где | Кто отвечает |
| ---- | --- | ------------ |
| фронт | …  | мы           |
| бэк   | …  | партнёр      |
```

### Code blocks — с language hint

````markdown
```bash
core/scripts/render-report-pdf.sh "docs/97 - Reports/<file>.md"
```

```json
{ "order_id": "abc123xyz", "status": "completed" }
```
````

## Rainbow tokens (semantic colors)

Применять **целенаправленно**, не для украшения:

| Token     | Семантика               | Когда                                                     |
| --------- | ----------------------- | --------------------------------------------------------- |
| 🔴 red    | Critical / блокер       | Уязвимости, ломающие факты, требует немедленного действия |
| 🟠 orange | Warning                 | Функциональная проблема, не критично                      |
| 🟡 yellow | Caution / TBD           | Старое, работает, но под вопросом / decision pending      |
| 🟢 green  | Confirmed / done        | Подтверждено, работает, пруф                              |
| 🔵 blue   | Info / data             | Нейтральная информация, цитата, данные                    |
| 🟣 purple | Architecture / decision | ADR, структурные решения, design                          |
| 🩶 gray   | Meta / neutral          | Вспомогательное                                           |

## Тон и стиль

### Язык — русский (основной)

Документация для internal team. Русский dominant. Технические термины (build, refactor, idempotency, polling, ADR, MVP, etc.) — на английском без перевода.

### Стиль — concrete, evidence-driven

- Короткие предложения; длинное разбивать.
- Сначала вывод, потом обоснование.
- Конкретика: не «бэк меняется», а «бэк обновит `openapi.yaml` с `<endpoint>` и `<field>`, см. ADR-NNN».
- Цифры и cite-pull из источника, не утверждения.
- Избегать «возможно», «наверное» — либо факт, либо гипотеза с пометкой `❓` или `[hypothesis]`.

### TL;DR обязательно (на длинных страницах)

Любая страница > 300 слов — первый параграф после H1 = TL;DR на 1-3 предложения.

### Нумерация фактов / пруфов

Для audit-отчётов — нумеруем: «Факт 1», «Факт 2», «Конкурент A», «Конкурент B». Читателю легче ссылаться в обсуждении.

## Чек-лист перед коммитом документа

1. [ ] Frontmatter на месте (минимум `title`, `description`).
2. [ ] Нет реальных секретов — `.env`, токены, приватные ссылки, ключи (см. [redaction](redaction.md)).
3. [ ] Ссылки работают (все целевые файлы существуют).
4. [ ] Rainbow tokens — семантически, не декоративно.
5. [ ] TL;DR в начале (если > 300 слов).
6. [ ] Секция «Связанные» в конце (минимум 2 ссылки, см. [knowledge-graph](knowledge-graph.md)).
7. [ ] Если файл в `50 - Specs/` — есть verifiable acceptance criteria (см. [sdd-first](sdd-first.md)).

## Связанные

- [knowledge-graph](knowledge-graph.md) — правила линковки.
- [sdd-first](sdd-first.md) — когда документ становится Spec, когда ADR.
- [Шаблоны](../../../docs/80%20-%20Templates/) — `spec.md`, `adr.md`, `session-log.md`, `report.md`.
