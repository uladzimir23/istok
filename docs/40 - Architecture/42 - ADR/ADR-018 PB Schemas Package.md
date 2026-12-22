---
title: ADR-018 — packages/pb-schemas — Shared Zod Collection Schemas
description: Вынести Zod-схемы PocketBase-коллекций (products, projects) в packages/pb-schemas — единый источник типов для apps/site (build-time) и apps/control-plane (browser).
status: accepted
date: 2026-12-22
supersedes: null
supersededBy: null
tags: [pocketbase, zod, packages, schemas, monorepo]
---

# ADR-018 — packages/pb-schemas — Shared Zod Collection Schemas

## Контекст

Phase 2 активирует PocketBase (ADR-010). Два приложения будут читать одни и те же
PB-коллекции (`products`, `projects`):

- **`apps/site`** — читает PB **на билде** (Next.js SSG, server-only). Сейчас
  Zod-схемы лежат в `apps/site/src/entities/product/schema.ts` и
  `apps/site/src/entities/project/schema.ts`. Используются для валидации MDX
  и (в Phase 2) для валидации PB-ответов на билде.

- **`apps/control-plane`** — будет читать PB **в браузере** (React Query).
  Нужны те же TypeScript-типы для форм, таблиц, readers. Если дублировать — два
  источника правды расходятся при изменении схемы коллекции.

Нужно решить, где держать источник истины по структуре PB-коллекций.

## Варианты

### A. Оставить схемы в apps/site, control-plane дублирует типы

apps/site остаётся источником правды. control-plane пишет свои интерфейсы вручную.

- Плюсы: нулевые изменения в site
- Минусы: дрейф типов между двумя приложениями неизбежен; при переименовании поля
  в PB нужно обновлять в двух местах; интерфейсы control-plane не проходят
  runtime-валидацию (нет Zod)

### B. packages/pb-schemas — Zod-схемы + TS-типы, без runtime SDK

Выделить `packages/pb-schemas` (`@istok/pb-schemas`): только Zod-схемы и
выведенные из них TypeScript-типы. Без PocketBase SDK (каждое приложение
инстанциирует `new PocketBase()` само).

Содержимое:
```
packages/pb-schemas/src/
├── product.ts   ← ProductSchema (Zod) + тип Product + CategorySchema
├── project.ts   ← ProjectSchema (Zod) + тип Project
└── index.ts
```

- Плюсы: единственный источник правды по структуре коллекций; оба приложения
  автоматически получают обновление при изменении схемы; Zod-валидация работает
  на билде (site) и в браузере (control-plane) одинаково
- Минусы: нужно перенести схемы из apps/site (одноразовая миграция)

### C. packages/pb-client с полноценным SDK

Создать `packages/pb-client` с инстансом PocketBase и типизированными reader-методами.

- Плюсы: полное переиспользование логики запросов
- Минусы: site читает PB server-only (Next.js), control-plane — browser. Одинаковый
  SDK-инстанс не работает для двух разных runtime. clariva-spa пробовала этот путь
  (`@clariva/pb-client`) — control-plane в итоге всё равно дублирует readers локально.

## Решение

Выбираем **B**.

Вариант C — ловушка: кажется удобным, но сломается на первом же server-only
компоненте. Вариант A — технический долг с первого дня Phase 2.

Вариант B — минимальный и правильный. Пакет содержит **только данные** (Zod-схемы),
не поведение (SDK, fetch). Каждое приложение само решает как и когда читать PB,
но описывает результат в единых типах. Это точно та же модель что Zod-контракты
в `packages/contracts` у playable-mcp — проверено.

Схемы — прямая миграция из `apps/site/src/entities/*/schema.ts`. Не изменяем
семантику, только меняем источник импорта.

## Последствия

**Что делаем:**
- Создаём `packages/pb-schemas/` с `package.json` (`@istok/pb-schemas`, private)
- Переносим `ProductSchema`, `CategorySchema`, типы из `apps/site/src/entities/product/schema.ts`
- Переносим `ProjectSchema`, типы из `apps/site/src/entities/project/schema.ts`
- В `apps/site`: обновляем импорты с `../entities/product/schema` на `@istok/pb-schemas`
- В `apps/control-plane/shared/lib/readers/`: импортируем типы из `@istok/pb-schemas`
- Корневой `package.json` Bun workspaces: добавить `"packages/pb-schemas"` в workspaces

**Что НЕ делаем:**
- Не выносим PocketBase SDK в shared-пакет
- Не пишем reader-функции в pb-schemas (это забота каждого приложения)
- Не тянем `pocketbase` как зависимость в pb-schemas (только `zod`)

**Обратимость:** легко — чистая ссылочная замена импортов. Если решение не прижилось,
схемы возвращаются в entities/ одним коммитом.

**Кто затронут:** `apps/site` (обновить импорты), `apps/control-plane` (source of truth
для readers), `bun.lockb` (новый workspace).

## Имплементация

Не начата. Spec: `docs/40 - Architecture/41 - Specs/003 — pb-schemas-package.md`.

## Связанные

- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — данные которые схемы описывают
- [[ADR-017 Control Plane App]] — основной новый потребитель pb-schemas
- [[ADR-012 Monorepo apps-packages Bun Workspaces]] — workspace структура
- [[Dashboard]]
