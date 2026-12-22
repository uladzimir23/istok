---
description: Ratify ADR — update frontmatter status proposed → accepted
argument-hint: <NNN>
---

Ratify ADR (proposed → accepted). Пользователь подтвердил решение — обновляем статус.

**Istok использует flat ADR layout** — файлы не перемещаются, только frontmatter обновляется.

## Шаги

1. **Найди файл** ADR-<NNN>:
   ```bash
   NN=$1
   TARGET=$(find "docs/40 - Architecture/42 - ADR/" \
            -name "ADR-$NN *.md" -not -name "README.md" | head -1)
   [[ -z "$TARGET" ]] && echo "ADR-$NN не найден" && exit 1
   ```

2. **Update frontmatter status:** `proposed` → `accepted`
   ```bash
   perl -i -pe 's/^status: proposed$/status: accepted/' "$TARGET"
   ```

3. **Update Dashboard.md** — переместить из «ADR в работе» в «Принятые ADR».

4. **Commit (опционально — предложить):**
   ```bash
   git add "$TARGET" "docs/00 - Indexes/Dashboard.md" \
     && git commit -m "docs(adr): ratify ADR-$NN — proposed → accepted"
   ```

## Пример

```bash
/ratify-adr 015
# → frontmatter status: proposed → accepted в ADR-015 Full FSD Layer Stack.md
# → Dashboard update
```

## Связанное

- `/new-adr` — создание ADR
- `/execute-adr` — следующий шаг (accepted → executed)
- `/index-adr` — обновить индекс
