---
title: TODO Аудит — findings
subtitle: TODO — что аудируем · TODO даты
author: sync-agency
date: 2026-08-15
---

::: tldr
- TODO — количество findings по severity.
- TODO — 2-3 самые критичные.
- TODO — рекомендации на первую неделю.
:::

## Scope аудита

TODO — что проверяли, какой период, какая методология. 2-3 абзаца.

## Резюме findings

::: metrics
::: metric
**TODO** _critical_
:::
::: metric
**TODO** _high_
:::
::: metric
**TODO** _medium_
:::
::: metric
**TODO** _low_
:::
:::

## Findings по severity

### [CRITICAL]{.chip .danger} — TODO название

**Что нашли:** TODO
**Где:** `path/to/file:line` или конкретный URL
**Impact:** TODO
**Fix:** TODO конкретное действие + owner

---

### [HIGH]{.chip .warn} — TODO название

**Что нашли:** TODO
**Где:** TODO
**Impact:** TODO
**Fix:** TODO

---

### [MEDIUM]{.chip .info} — TODO название

TODO

### [LOW]{.chip .muted} — TODO название

TODO

## Что делаем в первую неделю

- [ ] TODO — критичное #1
- [ ] TODO — критичное #2
- [ ] TODO — процесс: pre-commit hook / CI check

## Границы аудита

::: {.callout .info}
TODO — что НЕ проверяли (и почему). Показ границ = честность.
:::

## Методология

TODO — какими инструментами (semgrep, gitleaks, playwright, ручной обзор),
сколько человеко-часов, что читали.

---

**Прогон:** `--mobile --docx` (клиент часто пересылает audit-отчёты внутри
компании — DOCX редактируется, PDF читается на телефоне).
