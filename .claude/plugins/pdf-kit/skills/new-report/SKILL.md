---
name: new-report
description: >
  Создать новый отчёт из базового шаблона `docs/80 - Templates/report.md`.
  Каноничная раскладка — folder-per-report с JD-префиксом в `docs/90 - Reports/`
  (public) или `.private-vault/reports/YYYY-MM-DD-slug/` (internal).
triggers:
  - 'новый отчёт'
  - 'начать отчёт'
  - 'создать отчёт'
  - 'new report'
  - 'scaffold report'
---

# Skill: new-report

## Когда применять

- Pitch-ready case-study для внешней аудитории → public (`docs/90 - Reports/`)
- Evidence snapshot, internal post-event summary → private (`.private-vault/reports/`)
- Pre-ADR research доклад — но лучше в `.private-vault/discussions/`

## Когда НЕ применять

- Session log после работы → `/log` + skill `session-log`
- Incident post-mortem → `/new-postmortem` (пишет в `docs/30 - Operations/33 - Post-mortems/`)
- Operation steps → `/new-runbook`

## Процедура

**Конвенция раскладки — folder-per-report:** каждый отчёт в **своей изолированной папке**. Внутри — source `.md` + сгенерированные артефакты (`.pdf`, `.html`, `.docx`, `diagrams/`, `assets/`).

Каноничная структура (public):

```
docs/90 - Reports/90.NN - YYYY-MM-DD-<slug>/
├── 90.NN - YYYY-MM-DD-<slug>.md          ← main (то что редактируешь)
├── 90.NN - YYYY-MM-DD-<slug>.pdf         ← генерится render-pdf
├── 90.NN - YYYY-MM-DD-<slug>.mobile.pdf  ← опц., если --mobile
├── 90.NN - YYYY-MM-DD-<slug>.html        ← preview
├── 90.NN - YYYY-MM-DD-<slug>.docx        ← опц., если --docx
├── diagrams/                             ← auto, если есть mermaid
└── assets/                               ← опц., пользовательские картинки
```

Private (без JD-numbering, folder-per-doc):

```
.private-vault/reports/YYYY-MM-DD-<slug>/
├── report.md                    ← main
├── report.pdf
├── report.html
├── diagrams/
└── assets/
```

Slug — kebab-case, короткий: `install-sh-dryrun`, `paths-audit-fix`.

### 1. Уточни у пользователя (одним вопросом)

- Public или internal? (default — public если непонятно)
- Slug? (если не очевиден из контекста)

### 2. Определи next-free (только для public)

```bash
NN=$(ls "docs/90 - Reports/" 2>/dev/null | grep -oE '^90\.[0-9]+' | \
     sort -V | tail -1 | awk -F. '{printf "%02d", $2+1}')
[[ -z "$NN" ]] && NN="01"
```

### 3. Создать папку и скопировать шаблон

**Public:**
```bash
FOLDER="90.$NN - $(date +%Y-%m-%d)-<slug>"
TARGET="docs/90 - Reports/$FOLDER"
mkdir -p "$TARGET"
cp "docs/80 - Templates/report.md" "$TARGET/$FOLDER.md"
```

**Internal:**
```bash
FOLDER="$(date +%Y-%m-%d)-<slug>"
TARGET=".private-vault/reports/$FOLDER"
mkdir -p "$TARGET"
cp "docs/80 - Templates/report.md" "$TARGET/report.md"
```

### 4. Заполнить frontmatter

- `title:` — предложи 2-3 варианта на основе контекста
- `subtitle:` — опц.
- `date:` — сегодняшняя дата (ISO)
- `author:` — имя автора / команды / `UA·MCP`
- `audience:` — опц. (public pitch / internal eyes-only)

### 5. Открыть файл

Сообщи путь, пользователь пишет контент сам. **НЕ пиши за него содержимое отчёта.**

### 6. Когда контент готов

Предложи `render-pdf` skill для генерации PDF. Опц.: `--mobile` для мобильной версии, `--docx` для DOCX.

## Simplification note (Phase E, 2026-10-03)

Раньше skill поддерживал 6+13=19 variant templates (`client-report`, `sprint-report`, `audit-findings`, `post-mortem`, `meeting-notes`, `playable-brief`, …). Все они физически **не существовали** — refs на `templates/reports/verified/` и `templates/reports/experimental/` указывали в пустоту. Упростили до одного базового `docs/80 - Templates/report.md`.

**Если нужна variant-специфика** — используй **targeted commands** (не этот skill):
- `/new-postmortem <slug>` → `docs/30 - Operations/33 - Post-mortems/` (incident analysis, Google SRE canonical)
- `/log` → `docs/70 - Meetings & Logs/sessions/` (session logs)
- `/new-runbook <action>` → `docs/30 - Operations/31 - Runbooks/`
- Client-facing монтhly reports — часть upcoming `apps/mcp-server/src/crons/reports-generator.ts` (см. discussion 2026-10-03 cron-notifications-reports)

## Что НЕ делать

- Не пиши контент за пользователя
- Не создавай отчёт «на всякий случай»
- Не используй `templates/reports/verified/<name>.md` или `templates/reports/experimental/<name>.md` paths — их нет

## Связанное

- `docs/80 - Templates/report.md` — базовый шаблон
- Skill `render-pdf` — следующий шаг после заполнения
- `docs/90 - Reports/README.md` — folder-per-report канон (public)
- `/new-postmortem`, `/log`, `/new-runbook` — targeted scaffolds
