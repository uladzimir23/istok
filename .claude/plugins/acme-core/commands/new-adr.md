---
description: Создать новый ADR в `docs/40 - Architecture/42 - ADR/ADR-NNN <title>.md` (flat, Conventional Commits). Опц. делегирует в sub-агент `adr-drafter`.
argument-hint: [title]
---

Создай новый Architecture Decision Record.

**Layout — flat (istok использует плоскую структуру):**

Все ADR живут в `docs/40 - Architecture/42 - ADR/` напрямую.
Статус отслеживается в frontmatter (`status: proposed | accepted | executed | superseded | deprecated`).

## Шаги

1. **Найди следующий свободный номер:**
   ```bash
   MAX=$(find "docs/40 - Architecture/42 - ADR/" -name "ADR-*.md" \
               -not -name "README.md" -not -name "INDEX.md" 2>/dev/null | \
             grep -oE 'ADR-[0-9]+' | sort -V | tail -1 | sed 's/ADR-//' || echo "000")
   NN=$(printf "%03d" $((10#${MAX:-000} + 1)))
   ```

2. **Нет аргумента** — спроси один короткий title (или сгенерируй из контекста).

3. **Создай файл:**
   ```bash
   TARGET="docs/40 - Architecture/42 - ADR/ADR-$NN <title>.md"
   touch "$TARGET"
   ```

4. **Заполни frontmatter** (из `docs/80 - Templates/adr.md`):
   ```yaml
   ---
   title: ADR-NNN — <title>
   description: <one-sentence summary>
   status: proposed
   date: YYYY-MM-DD
   supersedes: null
   supersededBy: null
   tags: [<domain>, ...]
   ---
   ```

5. **Заполни структуру** (см. `docs/80 - Templates/adr.md`):
   - `## Контекст` — что триггернуло, что на кону
   - `## Варианты` — A / B / C с плюсами/минусами
   - `## Решение` — выбранный вариант + reasoning
   - `## Последствия` — Positive / Negative / Neutral + обратимость
   - `## Имплементация` — чеклист или placeholder
   - `## Связанные` — минимум 2 wiki-links (`[[ADR-XXX]]`, `[[Dashboard]]`)

6. **НЕ принимай решение за пользователя.** Если не определился — оставь proposed + опции.

7. **Обнови `docs/00 - Indexes/Dashboard.md`** — добавь строку в секцию «ADR в работе».

8. **НЕ коммить** — пользователь ratify, потом сам через `/commit`.

## Delegation к adr-drafter

Если обсуждение уже готово и решение принято — делегируй в sub-агент `adr-drafter`:

```
Agent(subagent_type="adr-drafter", prompt="<вся информация из обсуждения>")
```

## Lifecycle commands

- `/ratify-adr <NNN>` — `status: proposed → accepted`
- `/execute-adr <NNN>` — `status: accepted → executed`
- `/supersede-adr <NNN> --by <MMM>` — `status: → superseded`, `supersededBy: ADR-MMM`
- `/deprecate-adr <NNN>` — `status: → deprecated`
- `/index-adr` — regenerate `docs/40 - Architecture/42 - ADR/INDEX.md`

## Связанное

- `docs/80 - Templates/adr.md` — шаблон
- `docs/40 - Architecture/42 - ADR/README.md` — lifecycle гайд
- `docs/00 - Indexes/Dashboard.md`
- Skill `sdd-first` — когда ADR vs Spec vs код сразу
