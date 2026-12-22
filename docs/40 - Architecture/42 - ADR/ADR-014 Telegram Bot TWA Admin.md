---
title: ADR-014 — Telegram Bot + TWA as Admin Interface
description: Заменяем Custom Admin SPA (ADR-011) на grammy-бот + Telegram Web App — приёмник лидов, уведомления менеджеру и CRUD каталога без отдельного логина и URL.
order: 14
status: deprecated
date: 2026-12-02
supersedes: ADR-011
---

# ADR-014 — Telegram Bot + TWA as Admin Interface

> Supersedes [[ADR-011 Custom Admin SPA over PocketBase]].
> PocketBase (ADR-010) остаётся БД. Хостинг (ADR-013) не меняется —
> compose-стек расширяется одним bot-контейнером.

## Контекст

ADR-011 зафиксировал Vite + React SPA как интерфейс редактора фабрики. `apps/admin/`
заскаффолден, но реализация не начата. Параллельно ADR-005 оставил заглушку
`NEXT_PUBLIC_LEAD_ENDPOINT` — реального приёмника заявок с сайта до сих пор нет.

Два открытых пункта можно закрыть одним решением:

- **Лиды с форм** (`/contacts`, `/catalog/[slug]`) отправляются на endpoint → менеджер
  фабрики получает уведомление → оформляет заявку. Сейчас endpoint — заглушка.
- **CRUD каталога** (name, priceByn, pricingTiers[], sizes[], materials[], colors[],
  published) — нужен редактор «не для разработчика», без git и терминала.

Одновременно появился работающий прецедент из нашего же портфолио: проект
`~/Projects/zolotaya-podkova/` построен на **Bun + grammy + Vite TWA** и уже отработан
в проде. Переиспользование паттерна снижает риски.

Переоценка ADR-011 привела к следующему:

1. **Auth** в SPA требовал отдельного логина/пароля + URL `admin.istokmebel.by`, который
   нужно помнить. Редактор фабрики работает с телефона; новое «приложение» — лишний барьер.
2. **TWA** (Telegram Web App) открывается кнопкой в том же Telegram, которым пользователь
   уже пользуется каждый день. Auth — через `Telegram.WebApp.initData` (подпись Telegram),
   логин/пароль не нужен.
3. **Лиды** — естественная задача для бота: принять POST, сформировать сообщение, отправить
   менеджеру в личку. Объединяет два открытых пункта в одном сервисе.

## Варианты

### A. Telegram Bot (grammy) + TWA — `services/bot/` + обновлённый `apps/admin/`

- Плюсы:
  - Единый сервис: приёмник лидов + уведомления + вход в CRUD из одной точки.
  - Auth через Telegram — нет отдельного логина; редактор уже в TG.
  - TWA = Vite + React (тот же стек `apps/admin/`), `@telegram-apps/sdk` + PocketBase JS SDK.
  - Мобильный UX из коробки — фабрика работает с телефонов.
  - Паттерн отработан в `~/Projects/zolotaya-podkova/`; доноров кода достаточно.
  - `/rebuild` команда бота как ручной триггер rebuild-webhook (ADR-010).
  - Один новый Docker-контейнер в compose-стеке; `pb_data` и nginx не трогаются.
- Минусы:
  - Зависимость от Telegram как платформы (downtime Telegram = нет admin).
  - `TELEGRAM_BOT_TOKEN` — новый секрет в `.vault-private/secrets.md` и GitHub.
  - Редактор должен быть в Telegram (разумное допущение для 2026).
  - Если фабрика сменит менеджера, нужно сменить `CHAT_ID` в конфиге.

### B. Оставить Custom SPA (ADR-011) без изменений

- Плюсы: уже заскаффолден; знакомый стек без новых зависимостей.
- Минусы: отдельный URL, пароль, которого никто не помнит; лиды по-прежнему идут
  в заглушку; не нативен для мобильного UX; два отдельных вопроса решаются отдельно
  же — дольше и сложнее.

### C. Сторонний SaaS — Telegram-форвардер (make.com, n8n, Telegram бот как сервис)

- Плюсы: ноль кода для приёма лидов.
- Минусы: не решает CRUD каталога; внешняя зависимость; ещё один SaaS-сервис с
  тарификацией; паттерн не переиспользуем в следующих проектах фабрики.

### D. Email (Resend) — только приём лидов, без admin

- Плюсы: простейший endpoint, нет бота.
- Минусы: не решает CRUD; email медленнее TG-уведомления для быстрого ответа
  на заявку; ADR-005 изначально предполагал Resend как fallback, не основной канал.

## Решение

Выбираем **A. grammy-бот + TWA**.

Это единственный вариант, закрывающий оба открытых пункта одним сервисом.
Auth через Telegram убирает самый болезненный UX-барьер Custom SPA — отдельный логин.
Паттерн `Bun + grammy + Vite TWA` уже проверен в `zolotaya-podkova`: копируем
структуру `services/bot/` и адаптируем `apps/admin/` под TWA-окружение.

Выбор не противоречит ADR-010 (PocketBase остаётся БД) и ADR-013 (compose-стек
расширяется одним контейнером). ADR-011 superseded — `apps/admin/` остаётся в репо,
но получает `@telegram-apps/sdk` вместо standalone-логина.

## Последствия

**Что делаем:**

- Новый сервис `services/bot/` (Bun HTTP + grammy):
  - `POST /lead` — webhook с форм сайта: принимает JSON лида, шлёт сообщение
    менеджеру в Telegram с именем, телефоном, товаром/страницей, временем.
  - Команды бота: `/start`, `/admin` (открывает TWA), опционально `/rebuild`
    (тригерит rebuild-webhook ADR-010).
  - Dockerfile: `oven/bun:1.3-alpine`; порт 3010 (свободен на сервере).
- Обновить `apps/admin/` под TWA:
  - Добавить `@telegram-apps/sdk`; auth через `initData` вместо `pb.authWithPassword`.
  - CRUD каталога: список товаров → форма редактирования (name, priceByn,
    pricingTiers[], sizes[], materials[], colors[], published).
  - Zod-схемы из `apps/site/src/entities/*/schema.ts` переиспользуются — один
    источник правды.
- Обновить `NEXT_PUBLIC_LEAD_ENDPOINT` → `https://istokmebel.by/api/lead`
  (или прямой bot-endpoint, решается при имплементации).
- Новый секрет `TELEGRAM_BOT_TOKEN` + `TELEGRAM_MANAGER_CHAT_ID` в
  `.vault-private/secrets.md` и GitHub Actions.
- `infra/docker-compose.yml` — добавить сервис `bot` (image из GHCR).
- `deploy.yml` — добавить job `build-bot`: `docker build services/bot/ → push GHCR`.

**Что НЕ делаем:**

- Не убираем `apps/admin/` из репо — переориентируем под TWA, не пересоздаём.
- Не трогаем `services/pocketbase/`, схему коллекций, `pb_data`.
- Не меняем хостинг (ADR-013) — только расширяем compose новым контейнером.
- Не реализуем Resend email как основной канал — Telegram-уведомление достаточно;
  Resend может быть добавлен позже как дублирующий канал, отдельным ADR.
- Не добавляем управление схемой PB через TWA — только CRUD данных каталога.
- Не открываем bot-webhook публично без verifySignature grammy — только Telegram IP.

**Обратимость: лёгкая.** `services/bot/` — изолированный сервис; его остановка не
затрагивает публичный сайт, PocketBase или nginx. В крайнем случае лиды
снова идут в заглушку (`NEXT_PUBLIC_LEAD_ENDPOINT=''`), редактор возвращается
к сырой PB Admin UI. ADR-011 помечен superseded, но его подход технически жизнеспособен
как fallback.

**Кто затронут:**

- Менеджер фабрики — получает TG-уведомления о лидах; через кнопку `/admin` → TWA
  редактирует каталог прямо в Telegram, с телефона.
- Разработка — реализовать `services/bot/` (grammy, ~200 строк), адаптировать
  `apps/admin/` под TWA-auth.
- DevOps — добавить сервис в compose-стек, новый секрет, job в `deploy.yml`.
- Посетители сайта — форма заявки наконец доходит до реального получателя.

## Имплементация

Не начата. Стартует после финального смоук-теста PocketBase (ADR-010).

- [ ] Создать `services/bot/` — scaffolding Bun + grammy, Dockerfile.
- [ ] Реализовать `POST /lead`: принять JSON → `bot.api.sendMessage(CHAT_ID, ...)`.
- [ ] Команды `/start`, `/admin` (кнопка Menu Button → TWA URL).
- [ ] Опционально: `/rebuild` → HTTP POST на rebuild-webhook (ADR-010).
- [ ] Зарегистрировать бота в BotFather; задать `TELEGRAM_BOT_TOKEN` в secrets.
- [ ] Настроить webhook TG → `https://istokmebel.by/bot` (или внешний хук).
- [ ] Адаптировать `apps/admin/` под TWA: `@telegram-apps/sdk`, initData-auth.
- [ ] CRUD форма товара: поля из `apps/site/src/entities/product/schema.ts`.
- [ ] `infra/docker-compose.yml` — сервис `bot`, `deploy.yml` — job `build-bot`.
- [ ] Обновить `NEXT_PUBLIC_LEAD_ENDPOINT` в `.env` и GitHub secrets.
- [ ] Smoke-test: отправить форму с сайта → уведомление в TG → TWA → изменить товар.

## Связанные

- [[ADR-011 Custom Admin SPA over PocketBase]] — superseded этим ADR.
- [[ADR-010 PocketBase Activation Phase 2 Static Rebuild]] — БД остаётся; `/rebuild`
  в боте тригерит webhook из ADR-010.
- [[ADR-005 Content-as-Code Phase 1 No Backend]] — `NEXT_PUBLIC_LEAD_ENDPOINT`
  (заглушка, закрывается этим ADR).
- [[ADR-013 Hostfly Dedicated VPS Migration]] — compose-стек расширяется bot-контейнером
  на том же сервере; порты и nginx не меняются.
- [[ADR-012 Monorepo apps-packages Bun Workspaces]] — `services/bot/` добавляется
  в монорепо без изменения workspaces (не package.json-workspace, просто Dockerfile).
- [[Dashboard]]
