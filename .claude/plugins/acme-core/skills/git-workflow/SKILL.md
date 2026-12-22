---
name: git-workflow
description: Git-дисциплина проекта — Conventional Commits, scope-таксономия, ветки, pre-commit hooks, GitHub CLI (gh). Активируется перед `git add` / `git commit` / `git push` / созданием PR / issue / release.
---

# Skill: Git workflow

## GitHub CLI (обязательно)

Мы используем `gh` вместо raw git-flow для операций с GitHub. Установка:
`brew install gh` (macOS) / `apt install gh` (linux).

Первый раз: `gh auth login` — выбери GitHub.com + HTTPS + web browser.

**Основные операции:**

```bash
# Создать PR (из текущей ветки)
gh pr create --title "feat(catalog): add product card" --body "..." --draft

# Полный workflow feat
git checkout -b feat/catalog-card
# ... work ...
git commit -m 'feat(catalog): add product card'
git push -u origin feat/catalog-card
gh pr create --title "..." --body "..."

# Проверить статус
gh pr status
gh pr view                     # текущий PR
gh pr checks                   # CI-checks
gh pr merge --squash --delete-branch

# Issues
gh issue create --title "..." --body "..." --label bug
gh issue list --state open
gh issue close <n>

# Releases
gh release create v1.0.0 --generate-notes
gh release list

# Repo-inspection
gh repo view                   # текущий
gh repo clone owner/name
gh api repos/owner/name/pulls  # прямые API-вызовы если что-то не покрыто CLI
```

**Правила использования `gh`:**

- **PR-title = commit message головного commit'а** (или serial-summary если PR c multi-commit)
- **PR-body — «зачем»**, не «что» (diff уже показывает «что»)
- **`--draft`** пока не готов к ревью
- **`--label`** обязательно (feature, bug, refactor, docs, ...)
- **`gh pr merge --squash`** для feat-branches (чтобы main history оставался чистым)
- **`gh api`** — fallback для операций которых нет в CLI (комментарии, метаданные PR)

## Принципы

1. **Atomic commits** — один коммит = одна связная порция работы. Не мешаем
   `feat` + `refactor` + `docs` в одном коммите.
2. **Фазовый коммит** — после каждой завершённой фазы (см. Dashboard) делаем коммит.
   Не оставляем «половину фазы» без коммита.
3. **Никогда `--no-verify`** — pre-commit обязателен.
4. **`main` защищён** — force-push запрещён. Любые rewrite-операции (`rebase`, `reset --hard`,
   `push --force`) — только с явного разрешения пользователя.
5. **Commit message пишем осмысленно** — «что» очевидно из diff, в сообщении — «почему».

## Формат — Conventional Commits

```
<type>(<scope>): <subject>

[optional body — "почему", 72-char wrap]

[optional footer — refs, breaking, co-author]
```

### Типы

| Type       | Когда                                                    | Пример                                                |
| ---------- | -------------------------------------------------------- | ----------------------------------------------------- |
| `feat`     | Новая фича / компонент / страница                        | `feat(catalog): add product card`                     |
| `fix`      | Баг-фикс                                                 | `fix(seo): correct canonical for category page`       |
| `refactor` | Рефакторинг без смены поведения                          | `refactor(api): extract schema to shared`             |
| `perf`     | Оптимизация                                              | `perf(images): convert hero to AVIF`                  |
| `style`    | CSS/визуал без смены логики                              | `style(card): tighten spacing on mobile`              |
| `docs`     | docs/, ADR, README, CLAUDE.md, skills                    | `docs(adr): add ADR-001 backend choice`               |
| `chore`    | Зависимости, конфиги, build                              | `chore(deps): bump framework to x.y.z`                |
| `test`     | Только тесты                                             | `test(catalog): cover variant selection`              |
| `ci`       | GitHub Actions / workflows                               | `ci: add typecheck on PR`                             |
| `build`    | Build-система, bundler, config                           | `build: enable turbopack for dev`                     |
| `content`  | Изменения контента (тексты, описания)                    | `content(catalog): add product descriptions`          |
| `brand`    | Логотипы, токены, типографика, палитра                   | `brand: import vector logo`                           |
| `seo`      | meta, sitemap, robots, schema.org                        | `seo(catalog): add ItemList schema for category`      |

### Scopes (таксономия — адаптировать под проект)

**Docs:**
- `docs` — любой `docs/**`. Уточнять при желании: `docs(adr)`, `docs(brief)`, `docs(audit)`,
  `docs(brand)`, `docs(seo)`, `docs(roadmap)`.
- `adr` — для новых ADR-файлов.
- `claude` — `CLAUDE.md`, `.claude/skills/**`, `.claude/agents/**`, `.claude/settings*.json`.

**Code (когда появится стек):**
- `web` — фронтенд-приложение.
- `<backend>` — бэкенд (схема, hooks, миграции).
- `catalog`, `<feature>` — фичи по направлениям.
- `brand` — дизайн-токены, лого, типографика.
- `seo` — meta, sitemap, robots, schema.org.
- `analytics` — метрика, GA4, пиксели.
- `forms`, `inquiries` — формы заявок и интеграции.

**Infra:**
- `deps` — только package.json / lock.
- `config` — config-файлы (next.config, tsconfig, eslint, stylelint, prettier).
- `scripts` — `scripts/*`.

### Subject (первая строка)

- **Imperative mood**: `add`, `fix`, `rename` — НЕ `added`, `fixing`.
- **Lowercase** (кроме имён собственных и аббревиатур: `ADR-001`, `SEO`, `iOS`).
- **Без точки в конце**.
- **≤ 72 символа**.
- Конкретика > обтекаемость: `fix(form): prevent double submit on slow network` лучше
  чем `fix(form): minor tweak`.

### Body — когда писать

Когда **неочевидно почему** или меняется поведение, которое увидит пользователь /
другой разработчик. Иначе — не пишем. Body **на русском** — проект русскоязычный.

### Footer

- `Refs: <path>` — ссылка на ADR или раздел docs.
- `BREAKING CHANGE: <что сломалось>` — редко.
- `Co-Authored-By: Claude Opus <noreply@anthropic.com>` — для коммитов от ассистента.

## Фазовые коммиты — привязка к Dashboard

Каждая фаза из `docs/50 - Roadmap/` или Dashboard завершается одним или несколькими
коммитами с предсказуемым scope'ом. Ориентир — 1 фаза = 3–8 коммитов.

Пример Phase 0 (SDD-каркас):

- `chore(init): SDD scaffold (Claude skills + agents + Johnny Decimal docs)`
- `docs(brief): capture brand architecture, directions, catalog`
- `docs(audit): site as-is, content inventory, gaps`

Пример Phase 1 (Architecture decisions):

- `docs(adr): add ADR-001 backend choice`
- `docs(adr): add ADR-002 framework + App Router`
- `docs(adr): add ADR-003 hosting strategy`

## Правила перед коммитом

1. `git status` + `git diff` — нет ли случайных файлов (`.env`, `.DS_Store`, `node_modules/`).
2. В staging только то, что относится к коммиту (не мешаем фичи).
3. Если pre-commit hook упал — НЕ `--no-verify`. Исправляем причину, создаём **новый**
   коммит (не amend — hook-fail означает, что предыдущего коммита нет).

## Стейджинг — точечно

Избегаем `git add .` / `git add -A`. Добавляем по имени или директории:

```bash
# хорошо
git add ".private-vault/decisions/ADR-001-backend-choice.md"

# приемлемо (папка)
git add ".private-vault/decisions/"

# плохо
git add .
```

## Бранч-политика

**Init phase (сейчас) — `main` напрямую.** Один разработчик + ассистент, feature-ветки
избыточны.

**После запуска прода** — переходим на `main` + `feat/*`, через PR (для review-discipline
и CI-прогонов).

## Push-политика

- `git push origin main` — после каждой сессии с реальной работой (не держим локальные
  коммиты > 1 дня).
- `--force` / `--force-with-lease` на `main` — **запрещено**. Откат — через `revert`,
  не `reset`.

## Стоп-слова в коммит-месседжах

❌ `fix stuff`, `wip`, `updates`, `asdf`, `final`, `finalfinal`, эмодзи в subject.
❌ Личные заметки: `TODO fix later`, `хак, потом поправлю`.

✅ Конкретное действие: `fix(catalog): prevent infinite refetch on filter change`.

## Коммиты от ассистента

Когда коммит делает Claude Code:

- Footer:
  ```
  Co-Authored-By: Claude Opus <noreply@anthropic.com>
  ```
- **Перед коммитом всегда спрашиваем подтверждение** (если не было явной инструкции
  «коммить сам»).
- После успешного коммита — `git status`, убедиться что staging пустой.

### HEREDOC для многострочных сообщений

```bash
git commit -m "$(cat <<'EOF'
feat(catalog): add product card with size selector

Карточка модели с переключателем размеров. Размер передаётся
в форму заявки через query-параметр.

Refs: .private-vault/decisions/42 - ADR/ADR-005 Catalog UX.md

Co-Authored-By: Claude Opus <noreply@anthropic.com>
EOF
)"
```

## Связанные

- `CLAUDE.md` — root-level правила проекта.
- (у нас нет Dashboard.md) — фазы для привязки коммитов.
- [redaction](redaction.md) — что нельзя коммитить.
- [session-log](session-log.md) — что писать после серии коммитов.
