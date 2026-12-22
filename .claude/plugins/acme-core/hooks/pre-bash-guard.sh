#!/usr/bin/env bash
# ─── pre-bash-guard.sh ───────────────────────────────────────
# Claude Code PreToolUse hook на Bash. Блокирует опасные команды.
#
# Проверяет:
#   1. git commit — гоняет через check-secrets (если git-safety plugin установлен)
#      или простой grep-скан staged patches на bearer/api_key/AWS.
#   2. rm -rf на корневые директории (/, ~, $HOME) — hard block.
#   3. curl | sh с внешних URL — warning (пока не блок).
#
# Exit code semantics для PreToolUse:
#   0 → allow
#   2 → block (Claude видит error и не запускает команду)
#
# Input:
#   Claude Code передаёт JSON через stdin (новый spec) с полями tool_name, tool_input.
#   Fallback: env CLAUDE_TOOL_INPUT (старый spec).

set +e

# Читаем JSON — сначала stdin (новый API), fallback на env (старый).
INPUT="$(cat 2>/dev/null || true)"
[[ -z "$INPUT" ]] && INPUT="${CLAUDE_TOOL_INPUT:-}"
[[ -z "$INPUT" ]] && exit 0

# Достаём command из JSON. Новый формат: { tool_input: { command } }. Старый: { command }.
CMD="$(python3 -c "
import json, sys
try:
    d = json.loads('''$INPUT''')
    cmd = d.get('tool_input', {}).get('command') or d.get('command', '')
    print(cmd)
except Exception:
    pass
" 2>/dev/null)"

[[ -z "$CMD" ]] && exit 0

# ── 1. rm -rf на sensitive paths ──────────────────────────────────────
if echo "$CMD" | grep -qE 'rm[[:space:]]+-rf?[[:space:]]+(/[[:space:]]|/$|\$HOME|~|\.\.)'; then
  echo "✗ [acme-core:pre-bash-guard] blocked: rm -rf on sensitive path" >&2
  echo "   command: $CMD" >&2
  exit 2
fi

# ── 2. git commit — гоняем секрет-скан ────────────────────────────────
if echo "$CMD" | grep -qE '^[[:space:]]*git[[:space:]]+commit'; then
  # Проверяем staged patch на очевидные patterns
  STAGED="$(git diff --cached 2>/dev/null || echo '')"
  if echo "$STAGED" | grep -qE '(sk-[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|xoxb-[a-zA-Z0-9]+|Bearer[[:space:]]+[a-zA-Z0-9._-]{30,}|api[_-]?key[[:space:]]*=[[:space:]]*[a-zA-Z0-9]{20,})' 2>/dev/null; then
    echo "✗ [acme-core:pre-bash-guard] blocked: git commit contains what looks like a secret in staged changes" >&2
    echo "   Проверь git diff --cached; если это false-positive — unstage и коммить руками" >&2
    exit 2
  fi
fi

# ── 3. curl | sh warning ──────────────────────────────────────────────
if echo "$CMD" | grep -qE 'curl[[:space:]].*\|[[:space:]]*(sh|bash)'; then
  echo "⚠ [acme-core:pre-bash-guard] warning: curl | sh — проверь источник" >&2
  # Не блок, только предупреждение
fi

exit 0
