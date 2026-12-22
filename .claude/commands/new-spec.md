---
description: Создать SDD-спеку в `docs/40 - Architecture/41 - Specs/NNN — <title>.md` (flat). Spec = pre-ADR фича-brief.
argument-hint: [title]
---

Создай новую спецификацию фичи. **Flat**-канон (один файл на спеку, не папка).

Spec — это pre-ADR фича-brief: goal + non-goals + acceptance criteria + verification steps.
Когда спека ratified и фича реализуется — создаётся ADR с решениями по стеку.

## Шаги

1. **Прочитай шаблон** `docs/80 - Templates/spec.md`. Если отсутствует — heuristic из существующих specs в `docs/40 - Architecture/41 - Specs/`.

2. **Определи next-free номер:**
   ```bash
   NN=$(ls "docs/40 - Architecture/41 - Specs/" 2>/dev/null | grep -oE "^[0-9]+" | \
        sort -V | tail -1 | awk '{printf "%03d", $1+1}')
   [[ -z "$NN" ]] && NN="001"
   ```

3. **Нет аргумента** — спроси title или сгенерируй из контекста.

4. **Создай файл:**
   ```bash
   mkdir -p "docs/40 - Architecture/41 - Specs"
   SLUG="$NN — <kebab-slug>"
   TARGET="docs/40 - Architecture/41 - Specs/$SLUG.md"
   touch "$TARGET"
   ```

5. **Заполни frontmatter + структуру:**
   - Status: `draft`
   - **Goal / Non-goals** — чётко, без scope creep
   - **Acceptance criteria** — verifiable checkbox-пункты
   - **Verification** (manual smoke) — конкретные шаги
   - Архитектура, технические детали, риски, estimate, открытые вопросы
   - **Корнер-кейсы** — сценарии которые покрывает

6. **Заполни из контекста** (ADR, обсуждение). Ничего не выдумывай — `TBD: <owner>` если не знаешь.

7. **Секция «Связано»** — минимум 2 ссылки: ADR + Dashboard.

8. **НЕ коммить.**

## SDD-rule

Если просят написать код без существующей ratified спеки — стоп. Сначала спека → ratify → код.
См. skill `sdd-first`.

## Delegation к spec-drafter

Если хочешь автоматизировать — делегируй в sub-агент `spec-drafter`.

## Связанное

- `docs/80 - Templates/spec.md` — шаблон (если существует)
- `/new-adr` — после ratify спеки, если нужны архитектурные решения
- Skill `sdd-first` — дисциплина SDD
