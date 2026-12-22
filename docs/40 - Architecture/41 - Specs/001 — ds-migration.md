# Spec 001 — DS Migration: 3-layer Architecture

**Статус:** ratified
**Связанные:** [[ADR-016 Layered Design System Architecture]], [[ADR-004 SCSS Modules as Style Layer]]

## Goal

Переработать плоский `packages/design-system` (SCSS без npm-id) в трёхслойную архитектуру:
SCSS переезжает в сайт, `packages/brand-tokens` даёт общую token-базу, `packages/design-system`
становится React-библиотекой для `apps/control-plane`.

## Не-goals

- Менять визуальный дизайн сайта (цвета, шрифты, отступы).
- Создавать stories / Storybook на этом этапе.
- Переносить компоненты из `apps/site` в `packages/design-system` — это Phase 2.1+.
- Менять `apps/admin/` — он устарел, заменяется `apps/control-plane` (Spec 002).

## Acceptance criteria

### A. SCSS in-app (apps/site)

- [ ] `packages/design-system/` (плоская папка) удалена из `packages/`.
- [ ] Все SCSS-файлы перенесены в `apps/site/src/shared/design-system/`.
- [ ] `next.config.ts`: `loadPaths` обновлён с `["../.."]` на `["./src"]`.
- [ ] `bun run build` в `apps/site/` проходит без SCSS-ошибок.
- [ ] `bun run dev` на localhost:3000 — визуально нет регрессий (выборочная проверка
      главная / кресла / кроватки / корпусная).

### B. packages/brand-tokens

- [ ] `packages/brand-tokens/` создан с `package.json` (`@istok/brand-tokens`, private).
- [ ] Содержит SCSS-токены: colors, typography, elevation, motion, radius, z-index, focus.
      Адаптированы из `@clariva/brand-tokens` под палитру Исток/ELIS.
- [ ] `tsconfig.json` / `package.json#exports` настроены для SCSS-импортов.
- [ ] `apps/site/src/shared/design-system/` делает `@use "@istok/brand-tokens/..."` вместо
      локальных переменных для elevation/motion/radius/z-index (обогащение).
- [ ] `bun install` — workspace разрешает `@istok/brand-tokens`.

### C. packages/design-system (React)

- [ ] `packages/design-system/` пересоздан с `package.json` (`@istok/design-system`, private).
- [ ] React-компоненты адаптированы из `@clariva/design-system`: минимально — `AppSidebar`,
      `Button`, `Card`, `Badge`, `Avatar`, `Icon`, `Spinner`.
- [ ] Компоненты используют `@istok/brand-tokens` для токенов.
- [ ] `vite build --lib` проходит; выходной `dist/` создаётся.
- [ ] Пакет не импортируется `apps/site` ни в каком файле.

### Verification (manual smoke)

1. `cd apps/site && bun run dev` → localhost:3000 → страница «Кресла» — кресла отображаются
   с правильными цветами/шрифтами.
2. `cd apps/site && bun run build` — no errors, `out/` создаётся.
3. `cd packages/brand-tokens && bun run build` (если есть build script) — exits 0.
4. `cd packages/design-system && bun run build` — exits 0, `dist/` появляется.

## Архитектура

```
istok/
├── apps/
│   └── site/
│       └── src/
│           └── shared/
│               └── design-system/   ← (ранее packages/design-system/)
│                   ├── tokens/      # colors, typography, spacing, breakpoints
│                   ├── mixins/      # state-layer, elevation, focus
│                   └── base/        # reset, typography defaults
├── packages/
│   ├── brand-tokens/                # @istok/brand-tokens
│   │   ├── package.json
│   │   └── src/
│   │       ├── _colors.scss
│   │       ├── _elevation.scss
│   │       ├── _motion.scss
│   │       ├── _radius.scss
│   │       └── _z-index.scss
│   └── design-system/               # @istok/design-system (React)
│       ├── package.json
│       ├── vite.config.ts
│       └── src/
│           ├── components/          # AppSidebar, Button, Card, Badge, ...
│           ├── icons/
│           └── index.ts
```

## Ключевые технические детали

### next.config.ts изменение

```ts
// БЫЛО:
sassOptions: { loadPaths: ["../.."] }

// СТАЛО:
sassOptions: { loadPaths: ["./src"] }
```

### SCSS-импорты в site (после миграции)

```scss
// БЫЛО:
@use "packages/design-system/tokens/colors" as *;

// СТАЛО:
@use "shared/design-system/tokens/colors" as *;
```

### packages/brand-tokens/package.json

```json
{
  "name": "@istok/brand-tokens",
  "version": "0.1.0",
  "private": true,
  "exports": {
    "./*": "./src/*"
  }
}
```

### packages/design-system/package.json

```json
{
  "name": "@istok/design-system",
  "version": "0.1.0",
  "private": true,
  "peerDependencies": { "react": "^19.0.0" },
  "dependencies": { "@istok/brand-tokens": "workspace:*" },
  "devDependencies": { "vite": "^6", "@vitejs/plugin-react": "^4" }
}
```

### Корневой package.json (workspaces)

Убедиться что `"packages/brand-tokens"` и `"packages/design-system"` включены в `workspaces`.

## Риски

| Риск | Митигация |
|---|---|
| `loadPaths` меняется — сломанные `@use` во всех SCSS | Пакетный rename через `grep -r "packages/design-system"` перед переносом |
| clariva DS использует другую версию React | Проверить peerDeps; если конфликт — указать `>=18` |
| brand-tokens содержат clariva-специфичные цвета | Переменные цветов оставить как есть в `apps/site/src/shared/design-system/` — brand-tokens только дополняют |

## Estimate

**День 1:** Перенос SCSS в site → обновление loadPaths → `bun run build` ✓

**День 2:** Создание `packages/brand-tokens` → адаптация токенов → обогащение site DS

**День 3:** Создание `packages/design-system` → перенос компонентов из clariva → vite build ✓

## Открытые вопросы

1. Какие именно компоненты clariva DS нужны для Spec 002 (control-plane)?
   Минимальный набор: `AppSidebar`, `Button`, `Card`, `DataTable`, `Badge`, `Spinner`.

2. `@clariva/brand-tokens` → `@istok/brand-tokens`: только переименование или меняем
   токены цвета/шрифта? → Менять только брендовые токены (primary color, font family).
   Структурные токены (elevation, motion, radius) — копируем как есть.

## Связанные

- [[Dashboard]] — общий статус
- [[ADR-016 Layered Design System Architecture]] — решение
- [[ADR-004 SCSS Modules as Style Layer]] — SCSS-архитектура site
- [[ADR-017 Control Plane App]] — потребитель @istok/design-system
