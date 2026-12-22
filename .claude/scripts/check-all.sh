#!/usr/bin/env bash
# .claude/scripts/check-all.sh — прогоняет все plugin-tests в .claude/plugins/*/tests/*.sh
#
# Что запускает:
#   Каждый test-*.sh в каждом плагине (folder-per-plugin bundling).
#   Тесты sourc'ают свой _lib.sh, ищут fixtures рядом (не global).
#
# Exit: 0 = всё зелёное, 1 = хоть один test failed.
#
# Usage: bash .claude/scripts/check-all.sh
#        bash .claude/scripts/check-all.sh --plugin pdf-kit   # только один плагин

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLAUDE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
PROJECT_ROOT="$(cd "$CLAUDE_DIR/.." && pwd)"

RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; BOLD=$'\033[1m'; RESET=$'\033[0m'

# Optional --plugin filter
FILTER=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --plugin) FILTER="$2"; shift 2 ;;
    -h|--help)
      sed -n '2,15p' "${BASH_SOURCE[0]}" | sed 's/^# //;s/^#$//'
      exit 0 ;;
    *) echo "unknown: $1" >&2; exit 1 ;;
  esac
done

cd "$PROJECT_ROOT"

STAGES=()
FAIL_COUNT=0
TOTAL_TESTS=0

for plugin_tests in "$CLAUDE_DIR"/plugins/*/tests; do
  [[ -d "$plugin_tests" ]] || continue
  plugin_name="$(basename "$(dirname "$plugin_tests")")"

  if [[ -n "$FILTER" && "$plugin_name" != "$FILTER" ]]; then
    continue
  fi

  for test_file in "$plugin_tests"/test-*.sh; do
    [[ -f "$test_file" ]] || continue
    TOTAL_TESTS=$((TOTAL_TESTS+1))
    test_name="$(basename "$test_file" .sh)"
    label="$plugin_name / $test_name"

    echo
    echo "${BOLD}═══ $label ═══${RESET}"
    if bash "$test_file"; then
      STAGES+=("${GREEN}✓${RESET} $label")
    else
      STAGES+=("${RED}✗${RESET} $label")
      FAIL_COUNT=$((FAIL_COUNT+1))
    fi
  done
done

echo
echo "${BOLD}═══ Project-level checks ═══${RESET}"

# Ghost paths validation for all plugin files
if [[ -f "$SCRIPT_DIR/check-plugin-paths.sh" ]]; then
  TOTAL_TESTS=$((TOTAL_TESTS+1))
  echo
  echo "${BOLD}─── check-plugin-paths ───${RESET}"
  if bash "$SCRIPT_DIR/check-plugin-paths.sh"; then
    STAGES+=("${GREEN}✓${RESET} project / check-plugin-paths")
  else
    STAGES+=("${RED}✗${RESET} project / check-plugin-paths")
    FAIL_COUNT=$((FAIL_COUNT+1))
  fi
fi

echo
echo "${BOLD}═══ SUMMARY ═══${RESET}"
if [[ $TOTAL_TESTS -eq 0 ]]; then
  echo "${YELLOW}⚠${RESET} no tests found in .claude/plugins/*/tests/"
  exit 1
fi
for line in "${STAGES[@]}"; do echo "  $line"; done
echo
if [[ $FAIL_COUNT -eq 0 ]]; then
  echo "${GREEN}${BOLD}All $TOTAL_TESTS test suites passed.${RESET}"
  exit 0
else
  echo "${RED}${BOLD}$FAIL_COUNT of $TOTAL_TESTS test suites failed.${RESET}"
  exit 1
fi
