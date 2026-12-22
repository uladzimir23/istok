#!/usr/bin/env bash
# .claude/plugins/git-safety/tool/check-md-drift.sh
#
# Non-editing drift-детектор для CLAUDE.md. Сравнивает mtime CLAUDE.md с mtime
# наблюдаемых путей. Если что-то наблюдаемое менялось ПОСЛЕ CLAUDE.md — drift.
#
# Не редактирует CLAUDE.md — только отчитывается (JSON systemMessage для Claude
# Code Stop-hook, или человекочитаемо в TTY).
#
# Использование:
#   bash check-md-drift.sh              # human output
#   bash check-md-drift.sh --json       # JSON для Claude Code hook

set -uo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$REPO_ROOT"

CLAUDE_MD="CLAUDE.md"
[[ ! -f "$CLAUDE_MD" ]] && { echo "no CLAUDE.md" >&2; exit 0; }

# Наблюдаемые пути (istok-специфичные)
WATCH_PATHS=(
  "docs/40 - Architecture/42 - ADR"
  "docs/40 - Architecture/41 - Specs"
  "docs/80 - Templates"
  ".claude/plugins"
  ".claude/settings.json"
  "apps/site/src"
  "packages/design-system"
  "content"
  "infra"
)

# Timestamp последнего изменения CLAUDE.md (git-log, fallback на mtime)
CLAUDE_TS=$(git log -1 --format=%ct -- "$CLAUDE_MD" 2>/dev/null)
[[ -z "$CLAUDE_TS" ]] && CLAUDE_TS=$(stat -f "%m" "$CLAUDE_MD" 2>/dev/null || stat -c "%Y" "$CLAUDE_MD")

DRIFTED=()
for path in "${WATCH_PATHS[@]}"; do
  [[ ! -e "$path" ]] && continue
  # git log по пути (recursive для директорий)
  PATH_TS=$(git log -1 --format=%ct -- "$path" 2>/dev/null)
  [[ -z "$PATH_TS" ]] && continue
  if [[ $PATH_TS -gt $CLAUDE_TS ]]; then
    DRIFTED+=("$path")
  fi
done

MODE="human"
[[ "${1:-}" == "--json" ]] && MODE="json"

if [[ ${#DRIFTED[@]} -eq 0 ]]; then
  if [[ "$MODE" == "json" ]]; then
    echo '{"systemMessage": null}'
  else
    echo "✓ CLAUDE.md актуален"
  fi
  exit 0
fi

if [[ "$MODE" == "json" ]]; then
  # JSON systemMessage для Claude Code
  paths_json=$(printf '%s\n' "${DRIFTED[@]}" | python3 -c "
import sys, json
paths = [l.strip() for l in sys.stdin if l.strip()]
msg = 'CLAUDE.md может быть устаревшим — эти пути менялись позже:\n' + '\n'.join(f'  - {p}' for p in paths)
msg += '\n\nПрогони /git-safety:check-md-drift для деталей и обнови CLAUDE.md.'
print(json.dumps({'systemMessage': msg}))
")
  echo "$paths_json"
else
  echo "⚠ CLAUDE.md drift — эти пути менялись после CLAUDE.md:"
  for p in "${DRIFTED[@]}"; do
    echo "  · $p"
  done
  echo
  echo "Обнови CLAUDE.md (не автоматически — читай diff, вручную)."
fi

exit 0
