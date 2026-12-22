---
description: Regenerate `docs/40 - Architecture/42 - ADR/INDEX.md` — auto-scan flat ADR folder + сортировка по статусу и номеру
---

Regenerate ADR INDEX.md. Vanilla utility — обычно auto-triggered через `/new-adr`, `/ratify-adr` и другие lifecycle commands. Manual invocation полезен если index рассинхронизировался.

**Istok использует flat ADR layout** — все ADR в `docs/40 - Architecture/42 - ADR/ADR-NNN *.md`.

## Что делает

1. **Scan** `docs/40 - Architecture/42 - ADR/ADR-*.md` (исключая README.md, INDEX.md)
2. **Extract frontmatter** (title, status, date, tags, supersededBy)
3. **Verify consistency:** frontmatter status должен быть корректным — warn на mismatch
4. **Group по статусу:** proposed → accepted → executed → superseded → deprecated
5. **Sort** внутри каждой группы по ADR-NNN desc (newest first)
6. **Write** `INDEX.md` с header + grouped sections + link на каждый ADR

## Шаги

1. **Delegate to `docs-sync` agent** — это правильный owner:
   ```
   Agent(subagent_type="docs-sync",
         prompt="Regenerate ADR INDEX.md: scan docs/40 - Architecture/42 - ADR/ADR-*.md,
                 extract frontmatter, group by status, sort by ADR-NNN desc, write INDEX.md.")
   ```

2. **Alt: manual regen** — если docs-sync недоступен:
   ```bash
   find "docs/40 - Architecture/42 - ADR/" -name "ADR-*.md" \
     -not -name "README.md" -not -name "INDEX.md" | sort -V
   ```

3. **Verify output** — читай INDEX.md, проверь что все ADR перечислены.

4. **Commit (optional):**
   ```bash
   git add "docs/40 - Architecture/42 - ADR/INDEX.md" \
     && git commit -m "docs(adr-index): regenerate"
   ```

## Non-goals

- **Не двигает файлы** — только регенерирует таблицу
- **Не редактирует ADR тела** — только index

## Связанное

- `docs-sync` agent — regeneration owner
- `INDEX.md` — output
