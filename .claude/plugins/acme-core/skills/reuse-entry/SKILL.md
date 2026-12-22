---
name: reuse-entry
description: Зафиксировать перенос паттерна/решения/кода из другого проекта в `docs/60 - Reuse Log/from-<project>/YYYY-MM-DD <topic>.md` по шаблону. Активируется, когда пользователь говорит «зафиксируй перенос», «reuse из <project>», «мы взяли X из Y», а также при импорте существенных паттернов между проектами.
---

# Skill: Reuse Entry

## Когда применять

- Пользователь явно сказал зафиксировать перенос («зафиксируй что взяли из market»,
  «сделай reuse-entry», «reuse из istok»).
- Ты (или пользователь) заметил, что переносится **не одна строка**, а паттерн:
  файл, структура, скилл, набор компонентов, ADR-подход, конвенция именования.
- Adaptation этого паттерна под текущий проект — нетривиальная (что-то убрали, что-то улучшили).
- После donor-degit (клонирование архетипа) — сводная запись в `_shared/docs/60 - Reuse Log/`
  для кластера проектов.

**НЕ применять для:**

- Однострочных copy-paste (одна функция, одна константа) — это не паттерн.
- Установки npm-пакета — это dependency, а не reuse.
- Идей в голове до прототипа — это `90 - Ideas & Backlog/Inbox/`.
- Внутренних перемещений внутри одного проекта — это refactor.

## Процедура

1. **Убедись что папка есть.** Если нет `docs/60 - Reuse Log/` — создай её вручную (одноразово):
   ```bash
   mkdir -p "docs/60 - Reuse Log/_template"
   # положи туда reuse-entry.md шаблон из docs/80 - Templates/ если он в проекте есть
   ```

2. **Создай запись.** Путь: `docs/60 - Reuse Log/from-<project-slug>/YYYY-MM-DD <topic>.md`.
   Пример: `docs/60 - Reuse Log/from-market/2026-07-17 report-pdf-pipeline.md`.

3. **Скопируй шаблон:**
   ```bash
   cp "docs/60 - Reuse Log/_template/reuse-entry.md" \
      "docs/60 - Reuse Log/from-<project>/YYYY-MM-DD <topic>.md"
   ```

4. **Заполни frontmatter:**
   - `title`, `description` — краткие.
   - `date` — сегодня (ISO YYYY-MM-DD).
   - `source_project` — точное имя проекта-донора.
   - `source_path` — конкретный путь в доноре (не «где-то там»).
   - `target_path` — куда легло у нас.
   - `status` — `imported` (уже применили) / `proposed` (только собираемся) / `evaluating` /
     `skipped` (посмотрели, не взяли) / `rejected` (пробовали, не подошло).
   - `tags` — `reuse` + slug донора + тема.

5. **Заполни секции.** Особенно важны:
   - **«Что НЕ берём»** — контекст на будущее (иначе повторно оценим).
   - **«Адаптация»** — что изменили под наш контекст и почему.
   - **«Reversibility»** — насколько болезненно откатить.

6. **Если улучшили паттерн** — секция «Улучшения» + опционально зеркальная запись
   в `to-others/` для обратного экспорта.

## Формат имени файла

`YYYY-MM-DD <topic>.md` — дата первой (когда заметили), не последней.
Topic — kebab-lowercase-словами (напр. `report-pdf-pipeline`, `johnny-decimal-vault`).

## Жизненный цикл записи

```
proposed → evaluating → imported → (improved)
                     ↘ skipped
                     ↘ rejected
```

Обновляй `status:` в frontmatter при переходе. Не удаляй `skipped/rejected` —
это страховка от повторной попытки.

## Связанное

- `docs/60 - Reuse Log/README.md` — описание area, карта проектов-доноров.
- `docs/60 - Reuse Log/_template/reuse-entry.md` — локальный шаблон записи (папка `_template` внутри reuse log).
- Скилл `session-log` — часто используется вместе (session-log описывает,
  что делали; reuse-entry фиксирует конкретные переносы).
