---
description: Mark ADR as superseded by newer ADR — update frontmatter + link на replacement
argument-hint: <NNN> --by <MMM>
---

Supersede ADR — <NNN> заменён новым <MMM>.

**Istok использует flat ADR layout** — файлы не перемещаются, только frontmatter + body обновляются.

## Prerequisites

- Существует новый ADR-<MMM>
- Новый ADR явно упоминает что supersedes ADR-<NNN>

## Шаги

1. **Парси аргументы:**
   ```bash
   OLD=$1   # NNN — ADR который supersedes
   # $2 == "--by"
   NEW=$3   # MMM — новый ADR
   ```

2. **Найди ADR-<OLD>:**
   ```bash
   SOURCE=$(find "docs/40 - Architecture/42 - ADR/" \
            -name "ADR-$OLD *.md" -not -name "README.md" | head -1)
   [[ -z "$SOURCE" ]] && echo "ADR-$OLD не найден" && exit 1
   ```

3. **Verify ADR-<NEW> существует:**
   ```bash
   NEW_FILE=$(find "docs/40 - Architecture/42 - ADR/" \
              -name "ADR-$NEW *.md" -not -name "README.md" | head -1)
   [[ -z "$NEW_FILE" ]] && echo "⚠️  ADR-$NEW не найден — создай сначала" && exit 1
   ```

4. **Update frontmatter:**
   ```bash
   perl -i -pe 's/^status: .*$/status: superseded/' "$SOURCE"
   # Add supersededBy field (или обнови если уже есть)
   perl -i -pe 's/^supersededBy: .*$/supersededBy: ADR-'"$NEW"'/' "$SOURCE"
   ```

5. **Update body** — добавь в начало или в секцию `## Статус`:
   ```
   > **Superseded by [[ADR-$NEW]] on <today>**
   ```

6. **Commit:**
   ```bash
   git add "$SOURCE" && git commit -m "docs(adr-$OLD): superseded by ADR-$NEW"
   ```

## Связанное

- `/deprecate-adr` — для archived без replacement
- `/index-adr` — обновить индекс
