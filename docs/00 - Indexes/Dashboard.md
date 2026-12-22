---
title: istok — панель проекта
description: Главная страница документации с текущим статусом и ссылками на ключевое
order: 0
---

# istok — Dashboard

Корпоративный сайт мебельной фабрики «Исток-мебель» (istokmebel.by). Миграция с Tilda
на собственный стек. Этот проект — эталон SDD-практик для будущих проектов фабрики.

## Линзы по отделам

> Один проект — несколько углов зрения. Эта страница — общий статус.
> Если вы конкретный отдел — сразу к своей линзе:

- 🟦 [[01 Маркетинг]] — для отдела продаж и владельца: что строим, какие воронки,
  KPI, что нужно от вас.
- 🟪 [[02 Разработка]] — для разработчиков: стек, ADR-карта, зоны кода, риски,
  блокеры, окружения.

Шаблон новой dept-линзы — `docs/80 - Templates/dept-dashboard.md`.
Правила паттерна — `.claude/skills/multi-audience-docs.md`.

Впервые в проекте? → [[Архитектура знаний]] — карта слоёв документации и памяти за
5 минут чтения.

## Статус (2026-12-22)

- ✅ **Phase 0 — SDD-каркас завершён (2026-05-01).**
- ✅ **Phase 1 — ADR-каркас завершён (2026-05-01).** ADR-001..009. Цепочка хостинга:
  ADR-006 → ADR-008 → **ADR-009 (сервер агентства SYNC)** — актуальное.
- ✅ **Phase 1 — Имплементация завершена (2026-06-26).** `apps/site/` (Next.js 16, App Router,
  TS strict, Full FSD — ADR-015). 26 MDX-товаров, ~18 виджетов, SSG-карточки, CI-pipeline.
- ✅ **DNS-cutover apex завершён (2026-09-18).** `istokmebel.by` и `www.istokmebel.by`
  переведены на сервер агентства (89.169.54.11), SSL Let's Encrypt. Tilda отключена.
- ✅ **FSD-lite → Full FSD (ADR-015, 2026-12-09).** Слои `views/` и `features/` добавлены;
  `app/` реорганизован через route groups `(corporate)/` и `(catalog)/`.
- ✅ **Phase 2 ADR-каркас завершён (2026-12-22).** ADR-016..018 приняты:
  - ADR-016 — Layered DS Architecture (3 слоя: SCSS in-site, brand-tokens, design-system React)
  - ADR-017 — Control Plane App (Vite + React + FSD + React Query)
  - ADR-018 — packages/pb-schemas (Zod-схемы, shared)
- ✅ **Specs 001..003 написаны (2026-12-22).** Детальные спеки для Phase 2 имплементации.
- 🟡 **Phase 2 имплементация — не начата.** Три трека: DS migration, pb-schemas, control-plane.
- 🟡 **Открытые задачи:** приёмник заявок, портфолио, цены «Элис», визуальный QA.

### ADR landscape (2026-12-22)

| ADR | Название | Статус |
|---|---|---|
| ADR-001 | PocketBase as Backend | superseded by ADR-005 |
| ADR-002 | Next.js 16 as Frontend | accepted |
| ADR-003 | Brand Architecture: One Site Two Brands | accepted |
| ADR-004 | SCSS Modules as Style Layer | accepted |
| ADR-005 | Content-as-Code Phase 1 No Backend | accepted |
| ADR-006 | Self-hosted Docker VPS Hosting | superseded by ADR-008 |
| ADR-007 | Flat Repo Structure No Monorepo | superseded by ADR-012 |
| ADR-008 | GitHub Pages Static Export Hosting | superseded by ADR-009 |
| ADR-009 | Hetzner Agency Server Hosting | accepted |
| ADR-010 | PocketBase Activation Phase 2 | accepted |
| ADR-011 | Custom Admin SPA over PocketBase | **superseded by ADR-017** |
| ADR-012 | Monorepo apps-packages Bun Workspaces | accepted |
| ADR-013 | Hosting Migration to Hostfly VPS | accepted |
| ADR-014 | Telegram Bot + TWA as Admin Interface | **deprecated** |
| ADR-015 | Full FSD Layer Stack | accepted |
| ADR-016 | Layered Design System Architecture | accepted |
| ADR-017 | Control Plane App (Vite + React + FSD) | accepted |
| ADR-018 | packages/pb-schemas Shared Zod Schemas | accepted |

### Спринт Phase 2 (старт после 2026-12-22)

Три параллельных трека в порядке зависимостей:

| # | Задача | Спек | Дней | Блокирует |
|---|---|---|---|---|
| 1 | `packages/pb-schemas` — Zod-схемы | Spec 003 | 0.5 | control-plane readers |
| 2 | DS Migration: SCSS in-site + loadPaths | Spec 001 (часть A) | 1 | — |
| 3 | `packages/brand-tokens` | Spec 001 (часть B) | 1 | — |
| 4 | `packages/design-system` (React) | Spec 001 (часть C) | 1 | control-plane UI |
| 5 | control-plane scaffold + auth + Shell | Spec 002 | 1 | pb-schemas, design-system |
| 6 | control-plane: страницы товаров + проектов | Spec 002 | 1 | pb-schemas работает |
| 7 | Удалить `apps/admin/` | ADR-017 | 0.1 | control-plane работает |

**Итого: ~5–6 рабочих дней** (треки 1–4 параллельны).

## Текущий приоритет

✅ **Phase 0, Phase 1 (ADR + имплементация) завершены. DNS-cutover завершён.**

⏳ **Phase 2 — начинаем имплементацию:**
1. `packages/pb-schemas` (Spec 003) — самая быстрая, разблокирует остальное.
2. DS Migration (Spec 001) — SCSS переезжает в site, создаём пакеты brand-tokens и design-system.
3. `apps/control-plane` bootstrap (Spec 002) — Vite SPA + auth + Shell + страницы.

⏳ **Параллельно — открытые задачи для прода:**
4. **Приёмник заявок** — `NEXT_PUBLIC_LEAD_ENDPOINT`: Telegram-бот + Resend.
5. **Портфолио госзаказа** — реальные кейсы от клиента в `content/projects/`.
6. **Цены на «Элис»** — от клиента (8 моделей × 3 размера).
7. **Визуальный QA брейкпоинтов** — проверить вёрстку на границах sm/md/lg/xl.

## Ключевые документы

**Always:**
- [[Архитектура знаний]] — карта слоёв.
- `~/Projects/istok/CLAUDE.md` — видение, стек, redaction.

**Active scope (Phase 2):**
- [[Бриф проекта]] — бренд-архитектура, 3 направления, каталог Элис.
- `docs/40 - Architecture/42 - ADR/` — ADR-001..018.
- `docs/40 - Architecture/41 - Specs/` — Spec 001..003 (Phase 2 имплементация).

## Логи сессий

- [[2026-05-01 03-30 ADR-каркас Phase 1]] — SDD-каркас + ADR-001..007 (init)
- [[2026-06-26 23-24 Сверка docs с кодом, пивот на GitHub Pages]] — Phase 1 имплементация завершена
- 2026-12-22 — Phase 2 planning: ADR-016..018, Spec 001..003, .claude harness migration

## Открытые вопросы (требуют ответа клиента)

1. **Цены на «Элис».** Без них новый сайт остаётся «как Tilda» по контенту.
2. **Доступы:** есть ли уже Яндекс.Метрика / GA4 / Meta Business / Telegram-бот?
3. **Театральные кресла — каталог?** Сейчас только имена, без размеров/материалов.
4. **Сертификаты, кейсы госзаказа** — документы для страницы «О компании» и B2B-портфолио.

## Связанные

- [[01 Маркетинг]]
- [[02 Разработка]]
- [[Архитектура знаний]]
- [[Бриф проекта]]
- [[Сайт as-is]]
