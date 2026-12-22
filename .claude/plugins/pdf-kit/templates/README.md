# templates/ — шаблоны для типовых отчётов

Два тира:

- **Верхний уровень** (`templates/*.md`) — **проверенные** шаблоны, использовались
  в реальной работе, обновляются по мере эволюции CSS.
- **`experimental/`** — идеи, которые звучат разумно, но **не проверены боем**.
  Могут быть криво сформулированы, могут не соответствовать реальному workflow.
  Использовать на свой страх, при использовании — сообщать (graduation candidate).

Правило graduation: **experimental → верхний уровень**, когда шаблон использован
на реальном проекте ≥ 2 раза и структура подтверждена. Обратно — если верхний
не использовался 6+ месяцев.

## Верхний уровень (6 шаблонов)

| Шаблон | Для чего | Как часто используется |
|---|---|---|
| [client-report](client-report.md) | ежемесячный / квартальный отчёт клиенту | ~4/мес |
| [sprint-report](sprint-report.md) | итоги 2-нед спринта | ~2/мес |
| [audit-findings](audit-findings.md) | security / code / UX аудит | ~1/квартал |
| [post-mortem](post-mortem.md) | разбор инцидента | по факту (реже — лучше) |
| [meeting-notes](meeting-notes.md) | протокол встречи + action items | еженедельно |
| [playable-brief](playable-brief.md) | бриф на playable-креатив (Sync-специфика) | ~5/wave |

## Experimental (13 идей, не проверены)

**Client-facing:**
- [case-study](experimental/case-study.md), [proposal](experimental/proposal.md),
  [whitepaper](experimental/whitepaper.md), [onepager](experimental/onepager.md),
  [invoice](experimental/invoice.md)

**Engineering / product:**
- [prd](experimental/prd.md), [rfc](experimental/rfc.md),
  [design-review](experimental/design-review.md)

**Knowledge / process:**
- [runbook](experimental/runbook.md), [weekly-status](experimental/weekly-status.md),
  [glossary](experimental/glossary.md)

**Sync-specific:**
- [client-onboarding](experimental/client-onboarding.md),
  [campaign-report](experimental/campaign-report.md)

## Использование

```bash
# Проверенный шаблон:
cp ~/Projects/_pdf-kit/templates/client-report.md path/to/2026-09-01-monthly.md

# Experimental (на свой страх):
cp ~/Projects/_pdf-kit/templates/experimental/case-study.md path/to/case.md
# → заполнить, если удачно — предложить в PR перевод на верхний уровень
```

Или через skill `new-report` — Claude предпочтёт верхний тир, покажет experimental
только по явному запросу.

## Правила

- **Меняешь шаблон → обновляй эту таблицу.**
- Не добавлять `lorem ipsum` — только заголовки и `TODO:` метки.
- Experimental → верхний уровень: PR с обоснованием и ссылкой на реальное использование.
- Не бояться удалять — если experimental сидит без использования 6+ мес, `git rm`.
