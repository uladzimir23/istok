#!/usr/bin/env bash
# tests/test-pre-bash-guard.sh — smoke test for acme-core/hooks/pre-bash-guard.sh
set -uo pipefail
source "$(dirname "$0")/_lib.sh"

HOOK="$PLUGIN_DIR/hooks/pre-bash-guard.sh"

echo "▸ pre-bash-guard.sh smoke tests"

it "stdin JSON: safe command passes (exit=0)"
echo '{"tool_name":"Bash","tool_input":{"command":"ls"}}' | bash "$HOOK" >/dev/null 2>&1
[[ $? -eq 0 ]] && pass || fail "expected exit=0 for safe command"

it "stdin JSON: rm -rf / blocked (exit=2)"
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf /"}}' | bash "$HOOK" >/dev/null 2>&1
[[ $? -eq 2 ]] && pass || fail "expected exit=2 for rm -rf /"

it "stdin JSON: rm -rf \$HOME blocked (exit=2)"
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf $HOME"}}' | bash "$HOOK" >/dev/null 2>&1
[[ $? -eq 2 ]] && pass || fail "expected exit=2 for rm -rf \$HOME"

it "env fallback: CLAUDE_TOOL_INPUT with rm -rf / blocked"
CLAUDE_TOOL_INPUT='{"command":"rm -rf /"}' bash "$HOOK" >/dev/null 2>&1
[[ $? -eq 2 ]] && pass || fail "expected exit=2 via env"

it "no input at all: exits 0 (permissive)"
: | bash "$HOOK" >/dev/null 2>&1
[[ $? -eq 0 ]] && pass || fail "expected exit=0 with empty input"

it "git commit with fake bearer token blocked"
TMP="$(mktemp -d -t hook-test.XXXX)"
cd "$TMP"
git init -q
git config user.email test@test.local
git config user.name test
echo "Authorization: Bearer sk-ant-1234567890abcdefghijklmnopqrstuvwxyz1234567890" > secret.md
git add secret.md
echo '{"tool_name":"Bash","tool_input":{"command":"git commit -m test"}}' | bash "$HOOK" >/dev/null 2>&1
result=$?
rm -rf "$TMP"
cd "$PROJECT_ROOT"
[[ $result -eq 2 ]] && pass || fail "expected exit=2 for git commit with secret, got $result"

summary
