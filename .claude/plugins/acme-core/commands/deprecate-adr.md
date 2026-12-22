---
description: Mark ADR as deprecated (без replacement) — update frontmatter status → deprecated
argument-hint: <NNN> [--reason "..."]
---

Deprecate ADR — решение больше не применяется, **без replacement** новым ADR.

Отличается от `/supersede-adr` тем, что там есть замена, здесь — просто archived.

**Istok использует flat ADR layout** — файлы не перемещаются.

## Когда use case

- Проект отменил фичу описанную в ADR
- ADR был experimental, не прошёл в реализацию
- Решение устарело без замены новым ADR

**Не use case для:** заменили новым ADR — используй `/supersede-adr` вместо.

## Шаги

1. **Парси аргументы:**
   ```bash
   NN=$1
   REASON="$3"  # optional --reason "text"
   ```

2. **Найди ADR-<NN>:**
   ```bash
   SOURCE=$(find "docs/40 - Architecture/42 - ADR/" \
            -name "ADR-$NN *.md" -not -name "README.md" | head -1)
   [[ -z "$SOURCE" ]] && echo "ADR-$NN не найден" && exit 1
   ```

3. **Update frontmatter:**
   ```bash
   perl -i -pe 's/^status: .*$/status: deprecated/' "$SOURCE"
   ```

4. **Update body** — добавь в начало:
   ```
   > **Deprecated on <today>** — <reason или "no replacement">
   ```

5. **Commit:**
   ```bash
   git add "$SOURCE" && git commit -m "docs(adr-$NN): deprecate — $REASON"
   ```

## Связанное

- `/supersede-adr` — для ADR которые заменены новыми
- `/index-adr` — обновить индекс
