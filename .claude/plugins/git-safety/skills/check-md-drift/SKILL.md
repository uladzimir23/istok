---
name: check-md-drift
description: Non-editing drift report для CLAUDE.md — сравнивает когда файл менялся vs когда менялись ADR/skills/plugins. Устаревший CLAUDE.md → JSON systemMessage. Триггеры — «CLAUDE.md устарел», «drift check», «claude-md stale», «CLAUDE.md drift», «claude sync».
allowed-tools: Bash, Read
---

# Skill: /git-safety:check-md-drift

Wrapper над `.claude/plugins/git-safety/tool/check-md-drift.sh`. **НЕ редактирует**
CLAUDE.md — только детектит устарелость.

## Когда применять

- Периодически (через Stop-hook если настроен) — держит CLAUDE.md актуальным.
- После крупных изменений в ADR / скиллах / commands — CLAUDE.md может отражать старую картину.
- Пользователь замечает несоответствие между CLAUDE.md и фактическим состоянием.

## Процедура

### 1. Ручной прогон

```bash
bash .claude/plugins/git-safety/tool/check-md-drift.sh          # human output
bash .claude/plugins/git-safety/tool/check-md-drift.sh --json   # для Claude Code hook
```

Что делает:
- Смотрит git-timestamp `CLAUDE.md`.
- Сравнивает с git-timestamp'ами watched paths — см. `WATCH_PATHS` в script'е (ADR, Domains, Guides, Operations, Reference, Specs, Templates, plugins, settings, contracts, ports, adapters).
- Если что-то из watched менялось **после** последнего изменения CLAUDE.md → drift.
- `--json` — вывод в форме `{"systemMessage": "..."}` (Claude Code показывает как system-reminder).

### 2. Интеграция как Stop-hook

`.claude/settings.local.json`:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash .claude/plugins/git-safety/tool/check-md-drift.sh --json"
          }
        ]
      }
    ]
  }
}
```

После каждого ответа Claude — script проверяет и (если drift) шлёт напоминание.

## Что означает drift

- ADR принят, но CLAUDE.md не отразил новый статус / новую практику.
- Добавлен plugin / skill / command, но CLAUDE.md не упоминает.
- Удалён MCP-сервер, но CLAUDE.md ещё указывает.
- Изменилось `.claude/settings.json` (permissions), CLAUDE.md устарел на «плагинный тулинг».

## Как fix drift

- Читай CLAUDE.md с позиции «что мне нужно знать чтобы работать над проектом СЕЙЧАС».
- Обновляй только концизные факты — ссылки на docs (не переписывай оттуда).
- **Дисциплина:** «если сомневаешься, класть ли в CLAUDE.md — не клади, сделай скилл» (Anthropic best-practice).
- Меньше в CLAUDE.md → меньше drift → меньше поводов регулярно править.

## Watched paths

Смотри `.claude/plugins/git-safety/tool/check-md-drift.sh` секция `WATCH_PATHS`.
По умолчанию:

- `docs/40 - Architecture/42 - ADR/` — ADR changes
- `docs/40 - Architecture/41 - Specs/` — SDD спеки
- `docs/80 - Templates/` — template changes
- `.claude/plugins/`, `.claude/settings.json` — Claude Code config / tooling changes
- `apps/site/src` — основной код Next.js
- `packages/design-system` — SCSS токены/миксины
- `content/` — MDX-контент
- `infra/` — nginx, docker-compose

Если добавлен новый watched path — обнови script.

## Что нельзя

- **Не редактировать CLAUDE.md автоматически** — этот script только детектит, не правит; редактирует Claude или юзер.
- **Не игнорировать warning** — если drift долго не fix'ится → CLAUDE.md становится вводящим в заблуждение (хуже отсутствия).

## Связанное

- Скрипт: `.claude/plugins/git-safety/tool/check-md-drift.sh`
- Root CLAUDE.md: `<PROJECT_ROOT>/CLAUDE.md`
- Соседний скилл: `/git-safety:check-secrets`
