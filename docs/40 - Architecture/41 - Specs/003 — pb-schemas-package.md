# Spec 003 — packages/pb-schemas

**Статус:** ratified
**Связанные:** [[ADR-018 PB Schemas Package]], [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]]

## Goal

Создать `packages/pb-schemas` (`@istok/pb-schemas`) — единственный источник Zod-схем
и TypeScript-типов PocketBase-коллекций, потребляемый как `apps/site` (build-time),
так и `apps/control-plane` (browser).

## Не-goals

- Выносить PocketBase SDK в shared-пакет.
- Писать reader-функции (fetch/query) — это забота каждого приложения.
- Тянуть зависимость `pocketbase` в pb-schemas (только `zod`).
- Создавать серверные валидаторы или API-слой.

## Acceptance criteria

### A. Пакет создан и собирается

- [ ] `packages/pb-schemas/` создан с `package.json`:
      `name: "@istok/pb-schemas"`, `private: true`, `dependencies: { zod: "^3" }`.
- [ ] `packages/pb-schemas/src/index.ts` реэкспортирует все схемы и типы.
- [ ] `tsconfig.json` настроен (strict, moduleResolution: bundler / node16).
- [ ] Корневой `package.json`: `"packages/pb-schemas"` добавлен в `workspaces`.
- [ ] `bun install` от корня разрешает `@istok/pb-schemas` в обоих приложениях.

### B. Схемы перенесены из apps/site

- [ ] `packages/pb-schemas/src/product.ts` содержит:
      `ProductSchema` (Zod), `Product` (inferred type), `CategorySchema`, `Category`.
- [ ] `packages/pb-schemas/src/project.ts` содержит:
      `ProjectSchema` (Zod), `Project` (inferred type).
- [ ] Схемы семантически идентичны оригиналам в
      `apps/site/src/entities/product/schema.ts` и
      `apps/site/src/entities/project/schema.ts`.
      Поля, типы и `.optional()` / `.default()` — без изменений.

### C. apps/site обновлены

- [ ] `apps/site/src/entities/product/schema.ts` → файл удалён или содержит только
      реэкспорт из `@istok/pb-schemas` (без логики).
- [ ] `apps/site/src/entities/project/schema.ts` — аналогично.
- [ ] Все импорты в `apps/site` обновлены:
      `from "../entities/product/schema"` → `from "@istok/pb-schemas"`.
- [ ] `bun run build` в `apps/site/` проходит без ошибок типов.
- [ ] `bun run validate:content` в `apps/site/` проходит (Zod-валидация MDX не сломана).

### D. apps/control-plane использует схемы

- [ ] `apps/control-plane/shared/lib/readers/products.ts` импортирует `ProductSchema`
      из `@istok/pb-schemas`.
- [ ] `apps/control-plane/shared/lib/readers/projects.ts` импортирует `ProjectSchema`.
- [ ] TypeScript в control-plane проходит без ошибок (`tsc --noEmit`).

### Verification (manual smoke)

1. `cd packages/pb-schemas && bun run tsc --noEmit` — exits 0.
2. `cd apps/site && bun run build` — exits 0, `out/` создаётся.
3. `cd apps/site && bun run validate:content` — exits 0.
4. `cd apps/control-plane && bun run tsc --noEmit` — exits 0.

## Архитектура

```
packages/pb-schemas/
├── package.json              # @istok/pb-schemas, private, dep: zod
├── tsconfig.json
└── src/
    ├── product.ts            # ProductSchema + Product + CategorySchema + Category
    ├── project.ts            # ProjectSchema + Project
    └── index.ts              # реэкспорт всего
```

### Поток данных

```
apps/site (build-time)
  └── entities/product/loader.ts
        └── @istok/pb-schemas → ProductSchema.parse(pbRecord)

apps/control-plane (browser)
  └── shared/lib/readers/products.ts
        └── @istok/pb-schemas → z.array(ProductSchema).parse(list)
```

## Ключевые технические детали

### packages/pb-schemas/package.json

```json
{
  "name": "@istok/pb-schemas",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "dependencies": {
    "zod": "^3"
  }
}
```

> `"main": "./src/index.ts"` — работает в Bun workspaces без отдельного build-шага.
> Оба приложения импортируют TS-исходник напрямую; транспиляцию делает Vite (control-plane)
> и Next.js (site).

### packages/pb-schemas/src/product.ts (структура)

```ts
import { z } from "zod";

export const CategorySchema = z.enum(["chairs", "cabinets", "cribs"]);
export type Category = z.infer<typeof CategorySchema>;

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  category: CategorySchema,
  summary: z.string().optional().default(""),
  priceByn: z.number().optional(),
  published: z.boolean().default(false),
  // ... остальные поля из существующей схемы
});
export type Product = z.infer<typeof ProductSchema>;
```

### packages/pb-schemas/src/index.ts

```ts
export * from "./product";
export * from "./project";
```

### apps/site: миграция импортов

```bash
# Найти все импорты схем в site
grep -r "from.*entities/product/schema\|from.*entities/project/schema" apps/site/src/
# Заменить на @istok/pb-schemas
```

## Риски

| Риск | Митигация |
|---|---|
| apps/site использует поля специфичные для MDX (не-PB) | Проверить schema.ts перед переносом; MDX-специфичные поля оставить в entities/ как расширение |
| Схемы в entities/ отличаются от реальной PB-коллекции (ещё не созданы) | pb-schemas = source of truth; при создании PB-коллекций синхронизировать по схемам |
| `"main": "./src/index.ts"` — не все bundlers понимают | В Bun workspaces + Next.js / Vite это работает корректно; если нет — добавить tsconfig paths |

## Estimate

**4–6 часов** (самая простая из трёх спек):

1. Создать `packages/pb-schemas/` → `package.json` → `tsconfig.json`.
2. Скопировать и адаптировать схемы из `apps/site/src/entities/`.
3. Добавить в корневой `workspaces`.
4. Обновить импорты в `apps/site/`.
5. Убедиться что `bun run build` и `validate:content` проходят.

**Делать первой** — она разблокирует Spec 002 (control-plane читатели).

## Открытые вопросы

1. В `apps/site/src/entities/product/schema.ts` — есть поля специфичные для MDX
   (например, `content`, `images` из файловой системы), которые не будут в PB?
   → Проверить при имплементации. Если да — в `pb-schemas` кладём только PB-поля;
   в `apps/site/entities/` остаётся расширение типа `type MDXProduct = Product & { content: string }`.

2. `ProjectSchema` — какие поля там планируются в PB?
   → На старте: `id`, `name`, `slug`, `year`, `client`, `category`, `description`,
   `published`. Уточнить при создании PB-коллекции.

## Связанные

- [[Dashboard]] — общий статус
- [[ADR-018 PB Schemas Package]] — решение
- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — коллекции PB
- [[ADR-017 Control Plane App]] — потребитель (readers)
