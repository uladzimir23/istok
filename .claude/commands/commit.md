---
description: Создать atomic commit (или серию) из текущих незакоммиченных изменений. Conventional Commits с scope-конвенцией под JD-структуру istok.
---

Проанализируй текущее состояние git и создай атомарные коммиты.

## Алгоритм

1. Параллельно: `git status --short`, `git diff --stat`, `git log --oneline -5`.
2. Сгруппируй изменения по смыслу (один коммит = одна тема). Игнорируй `node_modules/`, `dist/`, `.next/`, `.out/` и прочее из `.gitignore`.
3. Для каждой группы:
   - Покажи список файлов и предложенный subject (Conventional Commits: `type(scope): subject`).
   - Дождись подтверждения пользователя на эту группу.
   - После апрува: `git add <файлы>` + `git commit -m "..."` через HEREDOC.
   - Проверь `git status` — staging пустой.
4. После всех коммитов — `git log --oneline -N` (N = число новых).

**Не пушить.** Push — отдельная команда.
**Не коммитить без апрува** на каждую группу, если только пользователь не сказал «коммить всё подряд».

## Conventional Commits — types

- `feat` — новая функциональность
- `fix` — багфикс
- `refactor` — без изменения поведения
- `style` — форматирование / SCSS / токены
- `docs` — только в `.md` / `CLAUDE.md` / `docs/`
- `content` — MDX/контент в `content/`
- `chore` — конфиги, deps, инфра
- `test` — только тесты
- `perf` — оптимизация
- `ci` / `build` — pipeline / build
- `revert` — откат

## Scope конвенция (под JD-структуру istok)

Scope = **где живёт основная масса изменений**.

### Корневой уровень

| Scope | Когда |
|---|---|
| `(repo)` или без scope | корневые файлы (`package.json`, `.gitignore`, общие scripts/) |
| `(docs)` | правки в `docs/` (несколько категорий или общее) |
| `(adr)` | новый/правка ADR в `docs/40 - Architecture/42 - ADR/` |
| `(spec)` | SDD/spec в `docs/40 - Architecture/41 - Specs/` |
| `(log)` | `docs/70 - Meetings & Logs/` |
| `(arch)` | `docs/40 - Architecture/` |
| `(brand)` | `docs/65 - Brand/` или брендинг-правки |
| `(seo)` | `docs/30 - SEO/` или мета/OG |
| `(report)` | `docs/97 - Reports/` |
| `(claude)` | `.claude/settings.json`, `.claude/plugins/*` |
| `(deps)` | `package.json`, workspace manifests |
| `(scripts)` | `.claude/scripts/*` (dev-tooling) |
| `(infra)` | `infra/` (nginx, docker-compose) |
| `(ci)` | `.github/workflows/` |

### Подпроекты монорепо

| Scope | Когда |
|---|---|
| `(site)` | `apps/site/` |
| `(admin)` | `apps/admin/` |
| `(pb)` | `services/pocketbase/` |
| `(ds)` | `packages/design-system/` |
| `(content)` | `content/` |
| `(plugin/<name>)` | правка внутри `.claude/plugins/<name>/` |

Пример: `feat(site): добавил виджет HeroPageBanner`

## Примеры

```
feat(site): карточки товаров SSG для category chairs
fix(adr): убрал устаревшую ссылку в ADR-009
refactor(ds): scss-tokens вынести в отдельный partial
content(content): добавил 3 новых MDX-продукта для корпусной
chore(deps): bun upgrade
ci: добавил deploy workflow
```

## Никогда не коммитить

- `.env*` (кроме `.env.example`)
- `.vault-private/**`
- `*.pem`, `*.key`, `*.ngrok*`
- `node_modules/`, `dist/`, `.next/`, `.out/`

## Co-Authored-By

Каждый коммит от Claude заканчивается:

```
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```

## Cross-cutting изменения

Если изменения касаются **двух или более** доменов:

- Если они **логически связаны** (например ADR + первый файл реализации) → **один коммит** с scope-list `(adr,site)` или общий `(arch)`
- Если **независимы** → **отдельные коммиты**

Сейчас → выполни шаги 1-2 и покажи план.
