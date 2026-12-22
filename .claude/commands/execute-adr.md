---
description: Mark ADR as executed — update frontmatter status accepted → executed + append Executed section
argument-hint: <NNN>
---

Mark ADR как executed (accepted → executed). Изменения из ADR **уже в коде** — фиксируем production reality.

**Istok использует flat ADR layout** — файлы не перемещаются, только frontmatter + body обновляются.

## Prerequisites

- Все execution checklist items из ADR выполнены (код в main, тесты проходят)
- Пользователь подтвердил что все ADR-defined changes уже реализованы

## Шаги

1. **Найди ADR-<NNN>:**
   ```bash
   NN=$1
   TARGET=$(find "docs/40 - Architecture/42 - ADR/" \
            -name "ADR-$NN *.md" -not -name "README.md" | head -1)
   [[ -z "$TARGET" ]] && echo "ADR-$NN не найден" && exit 1
   ```

2. **Update frontmatter status:** `accepted` → `executed`
   ```bash
   perl -i -pe 's/^status: accepted$/status: executed/' "$TARGET"
   ```

3. **Append секцию `## Имплементация`** (или обнови её) на основе реальных изменений:
   ```markdown
   ## Имплементация

   **Executed:** <today>

   - ✅ <артефакт 1 — файл/компонент>
   - ✅ <артефакт 2>
   - ✅ Верификация через `bun run build` / smoke test
   - ✅ Docs sync
   ```

4. **Update Dashboard.md** — статус фазы / текущей работы.

5. **Commit (опционально — предложить):**
   ```bash
   git add "$TARGET" "docs/00 - Indexes/Dashboard.md" \
     && git commit -m "docs(adr): execute ADR-$NN — <one-line summary>"
   ```

## Non-goals

- **Не создаёт** новых миграций / кода — только **фиксирует что уже сделано**

## Связанное

- `/ratify-adr` — предыдущий шаг (proposed → accepted)
- `/supersede-adr` — если ADR устарел
- `/index-adr` — обновить индекс
