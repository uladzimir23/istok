#!/usr/bin/env bash
# tests/_lib.sh — shared assertion helpers for plugin smoke tests.
#
# Bundled per-plugin: копия одинакова в каждом .claude/plugins/*/tests/_lib.sh.
# Плагин self-contained, при переносе в другой проект берётся вместе с тестами.
#
# Usage in a test:
#   source "$(dirname "$0")/_lib.sh"
#   assert_exit 0 "some command args"
#   assert_output_contains "pattern" "some command args"

# Плагин, к которому относятся эти тесты (papka выше tests/).
PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Корень проекта (для тестов, которым нужен --all-scope и т.п.).
PROJECT_ROOT="$(cd "$PLUGIN_DIR/../../.." && pwd)"
# Fixtures — рядом с _lib.sh в tests/.
FIXTURES="$(cd "$(dirname "${BASH_SOURCE[0]}")/fixtures" 2>/dev/null && pwd)"

RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; RESET=$'\033[0m'

PASSED=0
FAILED=0
CURRENT_TEST=""

it() {
  CURRENT_TEST="$1"
  echo -n "  · $1 ... "
}

pass() {
  echo "${GREEN}PASS${RESET}"
  PASSED=$((PASSED+1))
}

fail() {
  echo "${RED}FAIL${RESET}"
  echo "    $*"
  FAILED=$((FAILED+1))
}

assert_exit() {
  local expected="$1"; shift
  local actual
  "$@" >/dev/null 2>&1
  actual=$?
  if [[ "$actual" == "$expected" ]]; then
    pass
  else
    fail "expected exit=$expected, got $actual (cmd: $*)"
  fi
}

assert_output_contains() {
  local pattern="$1"; shift
  local out
  out=$("$@" 2>&1 || true)
  if echo "$out" | grep -qF "$pattern"; then
    pass
  else
    fail "output missing '$pattern' (cmd: $*)"
    echo "    ---"
    echo "$out" | head -5 | sed 's/^/    /'
    echo "    ---"
  fi
}

assert_output_not_contains() {
  local pattern="$1"; shift
  local out
  out=$("$@" 2>&1 || true)
  if echo "$out" | grep -qF "$pattern"; then
    fail "output should NOT contain '$pattern' (cmd: $*)"
  else
    pass
  fi
}

assert_file_exists() {
  local file="$1"
  it "file exists: $file"
  if [[ -f "$file" ]]; then pass; else fail "file not created: $file"; fi
}

summary() {
  echo
  echo "─────────────────────────────────"
  echo "  ${GREEN}Passed: $PASSED${RESET}   ${RED}Failed: $FAILED${RESET}"
  echo "─────────────────────────────────"
  [[ $FAILED -eq 0 ]] && exit 0 || exit 1
}
