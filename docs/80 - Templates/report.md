---
title: Название отчёта
subtitle: Однострочное summary (показывается под заголовком на cover page)
description: Дублирует subtitle для HTML <meta>, опционально длиннее
date: YYYY-MM-DD
author: Vladimir + Claude Opus
type: report
tags: [report, <topic>]
---

# Название отчёта

Срез на **YYYY-MM-DD** — кто составил.
Назначение: для кого / зачем (1 строка).

> Контекст: пара строк рекомендованных к чтению ссылок / предыдущих
> отчётов. Стилизуется как indigo blockquote.

---

## 1. TL;DR

Краткие итоги в bullet-форме (4-6 пунктов):

- **Главное 1** — что сделано/ratify-нуто
- **Главное 2** — что отложено
- **Главное 3** — что в работе

---

## 2. Раздел верхнего уровня

Текст параграфа с **bold-акцентами** и `inline code`.

### Подраздел

- Bullet
- Bullet с `code`
- Bullet с [ссылкой](https://example.com)

> Цитата / выделенный блок — индиго left-border + glass-bg.

---

## 3. Callout-боксы

Используем pandoc fenced divs — пять вариантов выделения.

::: {.callout .note}
Заметка по контексту. Используется для бокового замечания, которое
помогает понять решение, но не критично.
:::

::: {.callout .info}
Информационный блок — для нейтральных факт-summary.
:::

::: {.callout .warn}
Внимание: что-то требует осторожности. Например, paid API без TOS-review.
:::

::: {.callout .success}
Готово / pass criterion закрыт — выделяем зелёным.
:::

::: {.callout .danger}
Блокер. Описание что именно блокирует и до какого момента.
:::

---

## 4. Status badges

Inline-пилюли через bracketed_spans:

- ADR-028 [ACCEPTED]{.badge .accepted} — SDD direction
- ADR-007 [PROPOSED]{.badge .proposed} — PocketBase
- ADR-002 [SUPERSEDED]{.badge .superseded} — Trello SoT
- Phase 7.5 [DEFERRED]{.badge .deferred} — Remotion
- Sprint 03 [ACTIVE]{.badge .active} — текущий
- 1518/1523/1525 [BLOCKED]{.badge .blocked} — video carts
- `creative-analyst` [TBD]{.badge .tbd} — skill impl

Filled-вариант для плотных ячеек:

- [P0]{.badge .fill .blocked} критично
- [P1]{.badge .fill .proposed} высокий
- [✓]{.badge .fill .accepted} done

---

## 5. Таблицы

| Колонка   | Колонка        | Что               |
| --------- | -------------- | ----------------- |
| значение  | `code`         | описание          |
| значение  | **bold**       | описание          |

---

## 6. Код

Команда:

```bash
tools/render-report-pdf.sh "docs/97 - Reports/<file>.md"
```

---

## 7. Глоссарий

Канонический glossary проекта — `docs/00 - Indexes/Glossary.md`.
В отчёте можно либо сослаться, либо встроить subset для self-contained
PDF. Использовать pandoc definition lists:

ADR
:   Architecture Decision Record. Файл фиксирующий значимое
    архитектурное решение ДО кода. Статус: `proposed → accepted →
    superseded`.

approve-gate
:   Точка в Pipeline v2.1, где артефакт стадии должен быть утверждён
    человеком до перехода. Реализуется через GitHub PR review.

SDD
:   Spec-Driven Development. Каждая стадия pipeline-а пишет проверяемый
    spec + артефакт в файл; утверждение = PR review. См. ADR-028.

Полный список (~25 терминов) — в [[Glossary]] или
`docs/00 - Indexes/Glossary.md`.

---

## 8. Что предлагаю обсудить

1. Вопрос 1
2. Вопрос 2

---

## Cheat-sheet шаблонов

> Можно удалить эту секцию из финального отчёта — она здесь как
> референс синтаксиса.

| Pattern | Markdown |
|---|---|
| Callout | `::: {.callout .note}` ... `:::` |
| Badge | `[TEXT]{.badge .accepted}` |
| Glossary entry | `Term\n:   Definition.` |
| Footnote | `Текст[^1]` ... `[^1]: ссылка` |
| Page break | `<div class="page-break"></div>` |
| Subtitle | `subtitle:` field в frontmatter |
