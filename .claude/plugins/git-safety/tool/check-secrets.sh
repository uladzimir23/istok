#!/usr/bin/env bash
# .claude/plugins/git-safety/tool/check-secrets.sh
#
# Пре-скан на секреты. По умолчанию — только staged файлы (для lefthook pre-commit).
# С флагом --all — весь репозиторий (для аудита).
#
# Если установлен gitleaks — используется он (сильнее). Иначе — grep по эвристикам.
#
# Использование:
#   bash check-secrets.sh              # staged (git diff --cached)
#   bash check-secrets.sh --all        # весь репозиторий
#
# Exclude paths (не сканируются, всегда):
#   tests/fixtures/          — фикстуры с планированными «секретами» для тестов
#   tests/test-*.sh          — тестовые скрипты с fake-tokens
#   .claude/plugins/git-safety/skills/check-secrets/SKILL.md — сама доку с regex-примерами
#   .claude/plugins/git-safety/tool/check-secrets.sh — сам скрипт (self-ref)
#   .gitleaksignore файл проекта — если есть, паттерны из него тоже skip
#
# Exit: 0 = ok · 1 = найдены секреты (block commit) · 2 = ошибка окружения

set -uo pipefail

MODE="staged"
[[ "${1:-}" == "--all" ]] && MODE="all"

RED=$'\033[31m'; YELLOW=$'\033[33m'; GREEN=$'\033[32m'; RESET=$'\033[0m'
FOUND=0

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "${RED}✗ не git-репозиторий${RESET}" >&2
  exit 2
fi

# ── Exclude paths (для обоих путей — gitleaks и fallback) ──────────────
# Файлы/каталоги, которые содержат intentional fake secrets (fixtures, тесты)
# либо сама doc с regex-примерами. Никогда не сканируем.
is_excluded() {
  local p="$1"
  # Legacy top-level tests/ (upstream repo-core layout)
  [[ "$p" == tests/fixtures/* ]] && return 0
  [[ "$p" == tests/test-*.sh ]] && return 0
  # Per-plugin bundled tests/ (наш layout — bundled в каждом плагине)
  [[ "$p" == .claude/plugins/*/tests/fixtures/* ]] && return 0
  [[ "$p" == .claude/plugins/*/tests/test-*.sh ]] && return 0
  # Self-refs (skill сам содержит примеры regex, tool сканирует себя)
  [[ "$p" == .claude/plugins/git-safety/skills/check-secrets/* ]] && return 0
  [[ "$p" == .claude/plugins/git-safety/tool/check-secrets.sh ]] && return 0
  # Документация — содержит операционные примеры намеренно (не реальные секреты)
  [[ "$p" == "CLAUDE.md" ]] && return 0
  [[ "$p" == "CHANGELOG.md" ]] && return 0
  [[ "$p" == docs/* ]] && return 0
  # GitHub Actions — IP/host в env vars CI-конфига, не реальный секрет
  [[ "$p" == .github/workflows/* ]] && return 0
  # Dev/seed/test scripts — намеренно содержат dev-пароли для локального seed
  [[ "$p" == scripts/seed/* ]] && return 0
  return 1
}

# ── gitleaks путь (предпочтительно) ─────────────────────────────────────
if command -v gitleaks >/dev/null 2>&1; then
  echo "▸ using gitleaks"
  if [[ "$MODE" == "staged" ]]; then
    gitleaks protect --staged --no-banner --redact --verbose
  else
    gitleaks detect --no-banner --redact --verbose
  fi
  exit $?
fi

# ── Fallback: grep по эвристикам ────────────────────────────────────────
echo "${YELLOW}⚠ gitleaks не установлен — использую grep-эвристики${RESET}"
echo "  для лучшей защиты: brew install gitleaks"
echo

# Regex-паттерны (эвристики)
PATTERNS=(
  'sk-[a-zA-Z0-9]{20,}'                          # OpenAI
  'sk-ant-[a-zA-Z0-9_-]{20,}'                    # Anthropic
  'AKIA[0-9A-Z]{16}'                             # AWS access key
  'aws_secret_access_key[[:space:]]*=[[:space:]]*[a-zA-Z0-9/+]{40}'
  'ghp_[a-zA-Z0-9]{36,}'                         # GitHub PAT
  'gho_[a-zA-Z0-9]{36,}'                         # GitHub OAuth
  'ghs_[a-zA-Z0-9]{36,}'                         # GitHub server
  'xox[baprs]-[a-zA-Z0-9-]{20,}'                 # Slack
  'Bearer[[:space:]]+[a-zA-Z0-9._-]{30,}'        # Generic bearer
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'           # PEM keys
  'api[_-]?key[[:space:]]*[:=][[:space:]]*["'\''"]?[a-zA-Z0-9]{20,}' # api_key=...
  'password[[:space:]]*[:=][[:space:]]*["'\''][^"'\''$]{8,}'         # password="..."
  '189\.74\.113\.102'                              # Hostfly prod IP (istok)
  'root@[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}' # root@IP
)

# Собираем список файлов для скана
if [[ "$MODE" == "staged" ]]; then
  FILES=$(git diff --cached --name-only --diff-filter=ACM)
else
  FILES=$(git ls-files)
fi

[[ -z "$FILES" ]] && { echo "${GREEN}✓ нет файлов для скана${RESET}"; exit 0; }

# Скан
SKIPPED=0
while IFS= read -r file; do
  [[ ! -f "$file" ]] && continue
  # Пропускаем excluded paths
  if is_excluded "$file"; then
    SKIPPED=$((SKIPPED+1))
    continue
  fi
  # Пропускаем бинарники
  if file --brief --mime "$file" 2>/dev/null | grep -q 'charset=binary'; then continue; fi
  for pat in "${PATTERNS[@]}"; do
    if grep -nE "$pat" "$file" 2>/dev/null | grep -v '████' >/tmp/.secret-hit-$$; then
      if [[ -s /tmp/.secret-hit-$$ ]]; then
        while IFS=: read -r lineno match; do
          # Пропускаем placeholder emails и явные примеры
          echo "$match" | grep -qiE '(example|placeholder|your[_-]?key|xxxxxx|<[a-z_-]+>|dummy|test-key|fake|notarealkey)' && continue
          FOUND=$((FOUND+1))
          echo "${RED}✗ $file:$lineno${RESET}"
          echo "  ${match:0:120}"
        done < /tmp/.secret-hit-$$
      fi
      rm -f /tmp/.secret-hit-$$
    fi
  done
done <<< "$FILES"

echo
[[ $SKIPPED -gt 0 ]] && echo "${YELLOW}(пропущено $SKIPPED excluded файлов — fixtures, self-refs)${RESET}"

if [[ $FOUND -gt 0 ]]; then
  echo "${RED}════════════════════════════════════════${RESET}"
  echo "${RED}  Найдено потенциальных секретов: $FOUND${RESET}"
  echo "${RED}════════════════════════════════════════${RESET}"
  echo
  echo "Fix:"
  echo "  1. Замени секрет на ████ (U+2588) в тексте"
  echo "  2. Реальное значение — в .vault-private/secrets.md (gitignored)"
  echo "  3. Re-stage: git add <file> && re-commit"
  echo
  echo "${YELLOW}⚠ Не bypass через --no-verify${RESET}"
  exit 1
fi

echo "${GREEN}✓ секретов не найдено${RESET}"
exit 0
