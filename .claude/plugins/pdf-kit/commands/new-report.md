---
description: Скаффолд нового отчёта из шаблона (folder-per-report канон в `docs/97 - Reports/`)
argument-hint: [slug]
---

Инициируй новый отчёт на базе базового шаблона.

Аргумент: $ARGUMENTS (slug)

**Шаблоны** живут в `.claude/plugins/pdf-kit/templates/`:

| Шаблон | Для чего |
|---|---|
| `client-report` | ежемесячный / квартальный отчёт клиенту |
| `sprint-report` | итоги спринта |
| `audit-findings` | security / code / UX аудит |
| `post-mortem` | разбор инцидента |
| `meeting-notes` | протокол встречи + action items |

Специализированные команды (не через `/new-report`):
- `/new-postmortem <slug>` → `docs/45 - Engineering Workflow/post-mortems/`
- `/log` → `docs/70 - Meetings & Logs/`

`/new-report` остаётся для **pitch-ready внешних отчётов** (`docs/97 - Reports/`).

## Процедура

**Конвенция раскладки — folder-per-report:** каждый отчёт в своей папке.

### 1. Определи next-free номер

```bash
NN=$(ls "docs/97 - Reports/" 2>/dev/null | grep -oE '^[0-9]+' | \
     sort -V | tail -1 | awk '{printf "%02d", $1+1}')
[[ -z "$NN" ]] && NN="01"
```

### 2. Если slug не указан

Предложи на основе контекста (kebab-case, короткий).

### 3. Создай папку и скопируй шаблон

```bash
FOLDER="$NN - $(date +%Y-%m-%d)-<slug>"
TARGET="docs/97 - Reports/$FOLDER"
mkdir -p "$TARGET"
# Скопируй нужный шаблон из .claude/plugins/pdf-kit/templates/
cp ".claude/plugins/pdf-kit/templates/<variant>.md" "$TARGET/$FOLDER.md" 2>/dev/null || touch "$TARGET/$FOLDER.md"
```

### 4. Обнови frontmatter

- `title: <Human-readable>`
- `date: $(date +%Y-%m-%d)`
- `author: Агентство SYNC / Vladimir Mazyrec`
- Опц.: `subtitle`, `audience`, `tags`

### 5. Не пиши контент за пользователя

Сообщи путь, пользователь заполняет сам.

### 6. (Опционально) рендер в PDF

После заполнения — `/render <path>` для PDF/HTML/DOCX output.

## Redaction

Если отчёт содержит чувствительную информацию (IP, пароли, tokens) — заменять на `████`.
Skill `redaction` для подробностей.

## См. также

- `/render <file>` — PDF/HTML/DOCX output
- `/new-postmortem <slug>` — специализированный scaffold для incident analysis
- `/log` — session-log (не report)
