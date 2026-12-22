---
title: ADR-017 — Control Plane App (Vite + React + FSD)
description: Создать apps/control-plane вместо apps/admin — Vite SPA с FSD по образцу clariva-spa, React Router v7, React Query, PocketBase browser-side. ADR-011 superseded, ADR-014 deprecated.
status: accepted
date: 2026-12-22
supersedes: ADR-011
supersededBy: null
tags: [admin, control-plane, vite, react, fsd, pocketbase, react-query]
---

# ADR-017 — Control Plane App (Vite + React + FSD)

## Контекст

ADR-011 (Custom Admin SPA over PocketBase) зафиксировал намерение сделать кастомную
SPA-панель для Phase 2. ADR-014 предложил альтернативу через Telegram Bot + TWA.

Теперь Phase 2 открыта (ADR-010), и нам нужна конкретная архитектура. Цель панели:
редактор фабрики (нетехнический) может редактировать каталог товаров и проекты
в браузере без git. Дополнительно — мы как разработчики видим статус сборки,
управляем контентом.

`apps/admin` — заглушка Vite + React без архитектуры. Нет роутинга, нет DS,
нет PB-интеграции. Нет смысла дорабатывать — чище стартовать заново с правильной
структурой. Референс — `clariva-spa/apps/control-plane` (production-proven,
тот же стек, тот же монорепо-паттерн).

## Варианты

### A. Доработать apps/admin

Добавить роутинг, DS, PB-интеграцию в существующий apps/admin.

- Плюсы: не создаём новую папку
- Минусы: apps/admin — чистая заглушка без архитектуры; проще создать с правильной
  структурой сразу; путает название с "администраторской панелью" вместо "control plane"

### B. Создать apps/control-plane, apps/admin удалить

Создать `apps/control-plane` с нуля по образцу clariva-spa:
Full FSD (pages → features → widgets → shared/ui + shared/lib),
React Router v7, React Query с localStorage-персистентностью,
Shell с AppSidebar из `@istok/design-system`, PocketBase browser-side SDK.

- Плюсы: чистая архитектура с первого коммита; FSD — долгосрочная структура;
  React Query даёт оффлайн-first UX (редактор видит данные даже без сети);
  прямая преемственность с clariva-spa, легко переносить паттерны
- Минусы: нужно создать всё с нуля (хотя это 1-2 дня, не недели)

## Решение

Выбираем **B**.

ADR-014 (Telegram TWA) — отклоняем. TWA требует Telegram Premium у пользователя,
имеет ограниченный UX для форм с галереями, сложнее разрабатывать и тестировать.
Редактор фабрики будет работать с браузера ноутбука, не через Telegram.

FSD — правильный выбор для admin-приложения с несколькими доменами (products,
projects, возможно категории, цены, пользователи). Четкое разделение page → feature →
widget → shared/lib предотвращает клубок зависимостей при росте.

React Query с persistence — обязателен: редактор видит данные мгновенно на reload,
без белого экрана пока PB отвечает. `staleTime: 30s`, `gcTime: 24h` как в clariva.

PB-инстанс — browser-side, не server-only. Это SPA, не Next.js.

## Последствия

**Что делаем:**
- Создаём `apps/control-plane/` — Vite + React 19 + TypeScript strict
- FSD структура: `app/`, `pages/`, `features/`, `widgets/`, `shared/{ui,lib}`
- React Router v7 (file-based nested routes через `<Shell>`)
- `app/Shell.tsx` — `AppSidebar` из `@istok/design-system` + `<Outlet />`
- `app/auth.tsx` — AuthProvider: `pb.collection("_superusers").authWithPassword()`
- `app/QueryProvider.tsx` — TanStack React Query v5 + localStorage persister
- `shared/lib/pb.ts` — PocketBase instance (`new PocketBase(VITE_PB_URL)`)
- `shared/lib/readers/products.ts`, `readers/projects.ts` — typed collection readers
- `vite.config.ts` — `fs.allow: ["../../"]`, workspace packages в `optimizeDeps.exclude`
- `packages/pb-schemas` — источник Zod-типов для readers (см. ADR-018)
- `apps/admin/` — удаляем после того как control-plane работает

**Что НЕ делаем (Phase 2.0):**
- Нет real-time subscriptions (`pb.collection().subscribe()`) — простой polling/refetch
- Нет file upload UI для gallery — read-only Phase 2.0; full CRUD в Phase 2.1
- Нет multi-user ролей — только superuser в Phase 2.0

**ADR-014 (Telegram TWA Admin) — deprecated.** Решение отклонено в пользу web SPA.

**Обратимость:** легко — apps/control-plane изолировано от сайта. Удаление
apps/admin — аддитивное изменение (apps/admin не используется в деплое).

**Кто затронут:** `infra/docker-compose.yml` (добавить сервис control-plane),
`deploy.yml` (добавить build control-plane образа), `packages/design-system` (потребитель).

## Имплементация

Не начата. Spec: `docs/40 - Architecture/41 - Specs/002 — control-plane-bootstrap.md`.

## Связанные

- [[ADR-011 Custom Admin SPA over PocketBase]] — superseded этим ADR
- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — данные, с которыми работает панель
- [[ADR-016 Layered Design System Architecture]] — @istok/design-system для UI
- [[ADR-018 PB Schemas Package]] — типизация PB-коллекций
- [[Dashboard]]
