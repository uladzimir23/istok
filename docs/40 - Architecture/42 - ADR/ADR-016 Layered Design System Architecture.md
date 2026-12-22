---
title: ADR-016 — Layered Design System Architecture
description: Разбить плоский packages/design-system на три слоя — SCSS inline в site, packages/brand-tokens, packages/design-system (React) по образцу clariva-spa.
status: accepted
date: 2026-12-22
supersedes: null
supersededBy: null
tags: [design-system, scss, react, packages, control-plane]
---

# ADR-016 — Layered Design System Architecture

## Контекст

`packages/design-system` — плоская папка чистого SCSS без `package.json`. Сайт тянет
её через `loadPaths` в `next.config.ts` (44 файла делают `@use "packages/design-system/..."`).
Содержит только tokens, mixins, base. Нет React-компонентов, нет NPM-идентификатора.

Открылась Phase 2: нужна admin-панель (`apps/control-plane`) с полноценным React-UI.
Собирать компоненты с нуля дорого — в `clariva-spa` уже есть production-ready DS:
100+ компонентов (Button, Card, Sidebar, Charts, Icons), state-layer миксины M3,
и пакет бренд-токенов с полным набором SCSS (elevation, motion, radius, z-index,
frosted — которых нет в текущем istok DS).

Нужно решить: как организовать DS для двух приложений с разными потребностями —
сайт (только SCSS) и control-plane (SCSS + React-компоненты).

## Варианты

### A. Расширить плоский packages/design-system

Добавить React-компоненты в существующий `packages/design-system`, добавить
`package.json`, смешать SCSS и TSX в одной папке.

- Плюсы: не меняем loadPaths у сайта
- Минусы: один пакет тянут оба приложения; сайт получит лишние React-зависимости;
  нет разделения ответственности; сложно синхронизировать с upstream clariva-spa

### B. Три слоя по образцу clariva-spa

1. **SCSS in-app** — переносим SCSS из `packages/design-system/` в
   `apps/site/src/shared/design-system/`. Это то, что написано в CLAUDE.md / scss-skill
   как целевое место. Обновляем `loadPaths` на `./src`. Обогащаем
   из `@clariva/brand-tokens`.
2. **`packages/brand-tokens`** (`@istok/brand-tokens`) — SCSS-токены/базы для обоих
   приложений. Адаптированы из `@clariva/brand-tokens` под палитру Исток/ELIS.
3. **`packages/design-system`** (`@istok/design-system`) — React-компоненты. Адаптированы
   из `@clariva/design-system`. Используется **только** control-plane.

- Плюсы: чёткое разделение — site не тащит React-зависимости; DS для admin — готовые
  production-proven компоненты; brand-tokens — общий источник правды по токенам;
  структура идентична clariva-spa, легко мержить улучшения
- Минусы: нужна миграция loadPaths у сайта; временно два источника SCSS

### C. Оставить всё как есть, добавить отдельный пакет для admin

Не трогать `packages/design-system`, создать отдельный `packages/admin-ui` только
для control-plane.

- Плюсы: нулевые риски для сайта
- Минусы: дублирование токенов; два разных DS без общей базы; захламляет монорепо

## Решение

Выбираем **B**.

Текущий `packages/design-system` — SCSS без npm-идентификатора. Это временная
структура, не финальная архитектура. CLAUDE.md уже указывает на
`apps/site/src/shared/design-system/` как правильное место для DS сайта. Правильный
момент сделать миграцию — до имплементации Phase 2, пока admin-пакеты ещё не созданы.

Три-слойная архитектура clariva-spa — проверена в production. Не изобретаем велосипед:
берём готовое, адаптируем под бренд Исток/ELIS (только токены/цвета/шрифты;
структура компонентов не меняется). brand-tokens — общий SCSS-источник для сайта
и control-plane, что гарантирует консистентность брендинга в обоих приложениях.

## Последствия

**Что делаем:**
- `packages/design-system/` → `apps/site/src/shared/design-system/` (переносим SCSS)
- Обновляем `next.config.ts`: `loadPaths: ["./src"]` вместо `["../.."]`
- Создаём `packages/brand-tokens/` (`@istok/brand-tokens`) — SCSS с токенами,
  обогащёнными из clariva (elevation, motion, radius, z-index, focus, frosted)
- Создаём `packages/design-system/` (`@istok/design-system`) — React-компоненты
  из clariva, переименованные и ребрендированные под Исток

**Что НЕ делаем:**
- Сайт (`apps/site`) не импортирует React-компоненты из `@istok/design-system`
- `packages/design-system` (React) не раздаётся статикой и не попадает в сайтовый бандл

**Обратимость:** легко — все изменения локальны к монорепо. SCSS-миграция в site
обратима через git. Добавление пакетов — аддитивно.

**Кто затронут:** `apps/site` (обновить loadPaths, переместить SCSS),
`apps/control-plane` (новый потребитель DS), CI/Dockerfile (проверить build paths).

## Имплементация

Не начата. Spec: `docs/40 - Architecture/41 - Specs/001 — ds-migration.md`.

## Связанные

- [[ADR-004 SCSS Modules as Style Layer]] — стиль-архитектура site, которую не меняем
- [[ADR-012 Monorepo apps-packages Bun Workspaces]] — структура монорепо
- [[ADR-017 Control Plane App]] — основной потребитель @istok/design-system
- [[Dashboard]]
