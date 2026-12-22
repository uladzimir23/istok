---
description: Session-log в `docs/70 - Meetings & Logs/YYYY-MM-DD HH-MM <slug>.md` (flat, cleaned). Опц. приватная копия в `.vault-private/`.
---

Выпиши session-log по правилам skill `session-log`.

## Шаги

1. **Проверь, что была реальная работа:**
   - `git log --oneline -10` — были ли коммиты в сессии
   - `git diff --stat HEAD~5..HEAD` — что изменилось
   - Если ничего не менялось (только чтение/поиск) — **НЕ** создавай лог

2. **Прочитай предыдущий session-log** для контекста:
   ```bash
   ls "docs/70 - Meetings & Logs/" 2>/dev/null | grep -v README | tail -3
   ```

3. **Сгенерируй slug** — 2-3 слова: `adr-каркас`, `fsd-migrate`, `pb-activation`.

4. **Создай public cleaned версию:**
   ```bash
   STAMP=$(date +"%Y-%m-%d %H-%M")
   TARGET="docs/70 - Meetings & Logs/$STAMP $SLUG.md"
   touch "$TARGET"
   ```

5. **Заполни** (по шаблону `docs/80 - Templates/session-log.md`):
   ```yaml
   ---
   date: YYYY-MM-DD
   time: HH:mm
   type: session-log
   topic: "Одно предложение"
   commits: N
   tags: [session, claude-code, <domain>]
   ---

   # Сессия — YYYY-MM-DD HH:mm — <topic>

   ## Что делали
   - ...

   ## Решения принятые
   - ...

   ## Изменения
   - `path/file.ts` — что
   - Новые ADR: ADR-NNN <title>
   - Commits: `HASH1 HASH2 ...` (первые 7 символов)

   ## Следующие шаги
   1. ...

   ## Связанные
   - `[[Dashboard]]`
   ```

   **Cleaned = БЕЗ:** реальных IP, credentials, паролей, токенов (заменять на `████`).

6. **Опционально — приватная версия** в `.vault-private/`:
   - Только если в сессии была чувствительная информация (IP, creds, etc.)

7. **Предложить sync Dashboard** (обязательно):
   - Прочитай `docs/00 - Indexes/Dashboard.md` — есть ли значимые новые ADR / изменения
   - Показывай предложения пользователю, не применяй молча

8. **НЕ коммить автоматом.** Пользователь запустит `/commit`.

## Redaction (skill `redaction`)

Публичная версия — для внешнего аудита. Секреты автоматически чистятся:
IP → `████`, пароли/токены → `████`, приватные хосты → `████`.

## Связанные

- Skill `session-log` — базовые правила
- Skill `redaction` — что чистить перед публикацией
- `docs/80 - Templates/session-log.md` — шаблон
- `docs/00 - Indexes/Dashboard.md` — обновляется по итогу сессии
