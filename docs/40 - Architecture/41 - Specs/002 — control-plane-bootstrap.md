# Spec 002 — Control Plane Bootstrap

**Статус:** ratified
**Связанные:** [[ADR-017 Control Plane App]], [[ADR-018 PB Schemas Package]], [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]]

## Goal

Создать `apps/control-plane` — рабочее Vite SPA с авторизацией, Shell, роутингом и
двумя страницами (список товаров, список проектов), которые читают данные из PocketBase
через React Query с localStorage-персистентностью.

## Не-goals

- CRUD-формы для редактирования/создания записей (Phase 2.1).
- File upload для фото (Phase 2.1).
- Multi-user роли (только superuser в Phase 2.0).
- Real-time PB subscriptions — только polling/refetch.
- Деплой на `control.istokmebel.by` — это Phase 2.1 (сейчас dev-only).

## Acceptance criteria

### A. Scaffolding и структура

- [ ] `apps/control-plane/` создан с `package.json` (name: `@istok/control-plane`, private).
- [ ] `vite.config.ts` настроен: `fs.allow: ["../../"]`, workspace packages в
      `optimizeDeps.exclude`.
- [ ] TypeScript strict mode: `"strict": true` в `tsconfig.json`.
- [ ] FSD-структура: `app/`, `pages/`, `features/`, `widgets/`, `shared/{ui,lib}/`.
- [ ] `bun install` от корня монорепо разрешает зависимости.

### B. Авторизация

- [ ] `shared/lib/pb.ts` создан: `new PocketBase(import.meta.env.VITE_PB_URL)`.
- [ ] `app/auth.tsx` — `AuthProvider`: `pb.collection("_superusers").authWithPassword(email, pass)`.
- [ ] `pages/login/` — страница логина с формой (react-hook-form + zod).
- [ ] Успешный логин → редирект на `/products`.
- [ ] Прямой переход на `/products` без авторизации → редирект на `/login`.
- [ ] `pb.authStore` персистируется (PocketBase SDK сохраняет в localStorage по умолчанию).

### C. Shell и роутинг

- [ ] `app/Shell.tsx` — `AppSidebar` из `@istok/design-system` + `<Outlet />`.
- [ ] `app/router.tsx` — React Router v7, nested routes:
      `/` → redirect to `/products`
      `/login` — без Shell
      `/products` — ProductsPage в Shell
      `/projects` — ProjectsPage в Shell
- [ ] `AppSidebar` содержит навигацию: «Товары» / «Проекты».
- [ ] Активный route подсвечивается в sidebar.

### D. React Query и persistence

- [ ] `app/QueryProvider.tsx` — TanStack Query v5 с localStorage persister.
- [ ] Конфиг: `staleTime: 30_000`, `gcTime: 24 * 60 * 60 * 1000`.
- [ ] Serializer корректно обрабатывает `Date` объекты (ISO-string ↔ Date).
- [ ] Данные доступны после reload страницы без повторного запроса в PB (если не устарели).

### E. Страницы товаров и проектов

- [ ] `shared/lib/readers/products.ts` — `getProducts()`: `pb.collection("products").getFullList()`,
      результат валидируется через `z.array(ProductSchema)` из `@istok/pb-schemas`.
- [ ] `shared/lib/readers/projects.ts` — аналогично для `ProjectSchema`.
- [ ] `pages/products/` — таблица (или card-grid) со списком товаров (name, category, price,
      published). Показывает loading/error state.
- [ ] `pages/projects/` — таблица со списком проектов (name, year, client). Показывает
      loading/error state.

### Verification (manual smoke)

1. `cd apps/control-plane && bun run dev` → localhost:5173 → редирект на `/login`.
2. Логин с superuser email/pass из `.env.local` → редирект на `/products`.
3. Страница «Товары» → список товаров из PB отображается.
4. Reload → данные показываются мгновенно из cache (до истечения staleTime).
5. Страница «Проекты» → список проектов из PB отображается.
6. Logout → редирект на `/login`.

## Архитектура

```
apps/control-plane/
├── src/
│   ├── app/
│   │   ├── Shell.tsx          # AppSidebar + <Outlet />
│   │   ├── router.tsx         # React Router v7 route tree
│   │   ├── auth.tsx           # AuthProvider + useAuth hook
│   │   ├── QueryProvider.tsx  # TanStack Query v5 + localStorage persister
│   │   └── main.tsx           # <StrictMode><QueryProvider><RouterProvider /></>
│   ├── pages/
│   │   ├── login/
│   │   │   └── ui/LoginPage.tsx
│   │   ├── products/
│   │   │   └── ui/ProductsPage.tsx
│   │   └── projects/
│   │       └── ui/ProjectsPage.tsx
│   ├── features/              # (пусто для Phase 2.0)
│   ├── widgets/               # (пусто для Phase 2.0)
│   └── shared/
│       ├── lib/
│       │   ├── pb.ts          # PocketBase instance
│       │   └── readers/
│       │       ├── products.ts
│       │       └── projects.ts
│       └── ui/                # (пусто — берём из @istok/design-system)
├── .env.example               # VITE_PB_URL=http://localhost:8090
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Ключевые технические детали

### package.json (control-plane)

```json
{
  "name": "@istok/control-plane",
  "private": true,
  "dependencies": {
    "@istok/design-system": "workspace:*",
    "@istok/pb-schemas": "workspace:*",
    "@tanstack/react-query": "^5",
    "@tanstack/react-query-persist-client": "^5",
    "pocketbase": "^0.21",
    "react": "^19",
    "react-dom": "^19",
    "react-hook-form": "^7",
    "react-router": "^7",
    "zod": "^3"
  }
}
```

### shared/lib/pb.ts

```ts
import PocketBase from "pocketbase";
export const pb = new PocketBase(import.meta.env.VITE_PB_URL);
```

### app/QueryProvider.tsx

```tsx
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, gcTime: 86_400_000 } },
});

const persister = createSyncStoragePersister({ storage: window.localStorage });

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
      {children}
    </PersistQueryClientProvider>
  );
}
```

### shared/lib/readers/products.ts

```ts
import { z } from "zod";
import { ProductSchema } from "@istok/pb-schemas";
import { pb } from "../pb";

export async function getProducts() {
  const raw = await pb.collection("products").getFullList({ sort: "name" });
  return z.array(ProductSchema).parse(raw);
}
```

### vite.config.ts (ключевые настройки)

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: ["../../"] } },
  optimizeDeps: {
    exclude: ["@istok/design-system", "@istok/pb-schemas"],
  },
});
```

## Риски

| Риск | Митигация |
|---|---|
| `@istok/design-system` ещё не существует (Spec 001) | Создать stub `AppSidebar` прямо в control-plane на время; заменить после Spec 001 |
| `@istok/pb-schemas` ещё не существует (Spec 003) | Работать параллельно; Spec 003 проще и быстрее |
| PB superuser auth — коллекция `_superusers`, не `users` | Проверить PB версию: 0.21+ использует `_superusers` |
| localStorage persister — нет BSON, Date теряются | Использовать ISO-string в схемах; или custom serializer |

## Estimate

**День 1:** Scaffolding → vite config → tsconfig → FSD dirs → pb.ts → .env.example

**День 2:** AuthProvider → LoginPage → роутинг → Shell + AppSidebar stub

**День 3:** QueryProvider с persistence → readers (products + projects) → страницы с таблицами

**День 4:** Интеграция `@istok/pb-schemas` (после Spec 003) → `@istok/design-system`
(после Spec 001) → замена stubs → smoke-test

## Открытые вопросы

1. PB-коллекции называются `products` или `product`? — Проверить при создании коллекций
   в ADR-010 (используем plural: `products`, `projects`).
2. Нужна ли pagination на Phase 2.0? — Нет, `getFullList()` достаточно для каталога
   из ~50 товаров.

## Связанные

- [[Dashboard]] — общий статус
- [[ADR-017 Control Plane App]] — решение
- [[ADR-016 Layered Design System Architecture]] — источник @istok/design-system
- [[ADR-018 PB Schemas Package]] — источник типов
- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — данные, с которыми работает панель
