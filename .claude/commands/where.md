---
description: Навигатор по репозиторию istok — куда смотреть для конкретной темы (docs/, apps/, packages/, .claude/).
---

Пользователь спросил «где X». Найди и покажи компактный ответ.

## Алгоритм

### 1. Сначала проверь известные карты

**Корень проекта:**
- `README.md` — обзор проекта, стек, quick-start
- `CLAUDE.md` — дисциплина, стек, видение, структура репо. Главный источник правды

**Код (монорепо Bun workspaces):**
- `apps/site/` — Next.js 16, App Router, TypeScript strict, **Full FSD** (ADR-015)
  - `src/app/` — route groups: `(corporate)/` и `(catalog)/`
  - `src/views/` — FSD pages-слой (Next.js резервирует `pages/`)
  - `src/widgets/` — составные UI-блоки (~18 виджетов)
  - `src/features/` — интерактивные features
  - `src/entities/` — доменные сущности (product, project, brand)
  - `src/shared/` — UI-kit, утилиты, типы
- `apps/admin/` — Vite + React SPA (ADR-011)
- `services/pocketbase/` — PocketBase бинарь + миграции (ADR-010, Phase 2)
- `packages/design-system/` — SCSS токены/миксины/базы (общий для site + admin)
- `content/` — MDX-контент Phase 1
  - `content/products/chairs/` — театральные кресла
  - `content/products/cabinets/` — корпусная мебель (комоды/столы/стеллажи/шкафы)
  - `content/products/cribs/` — детские кроватки ELIS
  - `content/projects/` — портфолио госзаказа

**Инфра:**
- `infra/nginx/` — nginx конфиги (container, istokmebel.by, new.istokmebel.by)
- `infra/docker-compose.yml` — prod compose (источник для /opt/istok/ на сервере)
- `docker-compose.dev.yml` — локальный dev
- `.github/workflows/deploy.yml` — CI: 3 образа → GHCR → ssh compose

**Проектная документация (Johnny Decimal, public):**
- `docs/00 - Indexes/` — `Dashboard.md` (live status board), dept-лензы
- `docs/10 - Brief & Requirements/` — бриф проекта, требования, клиентские реалии
- `docs/20 - Audit/` — Сайт as-is на Tilda, аудит
- `docs/30 - SEO/` — SEO-стратегия, мета-теги
- `docs/40 - Architecture/` — архитектурные заметки
  - `docs/40 - Architecture/42 - ADR/` — ADR-001..015 (flat, frontmatter-lifecycle)
  - `docs/40 - Architecture/41 - Specs/` — SDD спеки по фичам (через `/new-spec`)
- `docs/45 - Engineering Workflow/` — workflow, runbooks, процессы
- `docs/50 - Roadmap/` — фазы, планы
- `docs/55 - Design System/` — дизайн-документация
- `docs/60 - Content/` — контент-стратегия, тексты
- `docs/65 - Brand/` — брендбук, лого, цвета
- `docs/67 - SMM/` — SMM-материалы
- `docs/70 - Meetings & Logs/` — session-логи (через `/log`)
- `docs/80 - Templates/` — шаблоны: adr, session-log, dept-dashboard
- `docs/90 - Ideas & Backlog/` — идеи, бэклог
- `docs/97 - Reports/` — отчёты

**Плагины Claude Code:**
- `.claude/README.md` — гид по структуре
- `.claude/settings.json` — permissions + hooks
- `.claude/agents/` — adr-drafter, docs-sync, skills-audit, spec-drafter
- `.claude/commands/` — все slash commands (`/commit`, `/new-adr`, `/log`, etc.)
- `.claude/plugins/acme-core/` — SDD методология (7 skills, hooks)
- `.claude/plugins/pdf-kit/` — markdown → PDF (4 skills + render.sh tool)
- `.claude/plugins/git-safety/` — секрет-скан + CLAUDE.md drift (2 skills + tools)
- `.claude/plugins/istok-core/` — istok-специфичные skills (pocketbase, scss-modules, snapshot, multi-audience-docs)

**Секреты (gitignored):**
- `.vault-private/secrets.md` — реальные значения (IP, пароли, токены)

### 2. Если не нашёл по картам — grep

```bash
grep -ril "<topic>" docs/ .claude/ CLAUDE.md README.md 2>/dev/null | head -10
grep -ril "<topic>" apps/site/src/ content/ 2>/dev/null | head -10
```

### 3. Ответ — компактно

Формат:
- **3-5 ссылок** на конкретные файлы (с разделом, если файл большой)
- **1 строка-объяснение** на каждую: «зачем сюда»
- Если темы нет в репе — сказать прямо

## Примеры запросов

- «где ADR про X» → `docs/40 - Architecture/42 - ADR/ADR-NNN *.md`
- «где виджеты» → `apps/site/src/widgets/`
- «где SCSS токены» → `packages/design-system/`
- «где контент кресел» → `content/products/chairs/`
- «где деплой настроен» → `infra/docker-compose.yml` + `.github/workflows/deploy.yml` + `CLAUDE.md` секция «Хостинг»
- «где session-логи» → `docs/70 - Meetings & Logs/`
- «где рендерить PDF» → `.claude/plugins/pdf-kit/tool/render.sh` + skill `pdf-kit:render-pdf`
- «где секрет-скан» → `.claude/plugins/git-safety/tool/check-secrets.sh`
- «где методология SDD» → skill `acme-core:sdd-first` + CLAUDE.md секция «Документативный подход»
- «где PocketBase настройки» → `services/pocketbase/` + `CLAUDE.md` секция Phase 2 + ADR-010
- «где дизайн-система Исток/ELIS» → `packages/design-system/` + `docs/55 - Design System/`
- «где текущее состояние проекта» → `docs/00 - Indexes/Dashboard.md` + `CLAUDE.md` секция «Текущее состояние»
