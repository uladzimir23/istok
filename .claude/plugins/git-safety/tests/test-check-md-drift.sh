#!/usr/bin/env bash
# tests/test-check-md-drift.sh — smoke test for git-safety/tool/check-md-drift.sh
set -uo pipefail
source "$(dirname "$0")/_lib.sh"

DRIFT="$PLUGIN_DIR/tool/check-md-drift.sh"

echo "▸ check-md-drift.sh smoke tests"

# Setup: tmp git repo, plant CLAUDE.md, plant a watched-path file with later commit
TMP="$(mktemp -d -t drift-test.XXXX)"
trap 'rm -rf "$TMP"' EXIT

setup_drift_repo() {
  rm -rf "$TMP"; mkdir -p "$TMP/.claude/skills" "$TMP/.claude/plugins"
  cd "$TMP"
  git init -q
  git config user.email test@test.local
  git config user.name test
  echo "# Project CLAUDE.md" > CLAUDE.md
  git add CLAUDE.md
  git commit -q -m "add CLAUDE.md"
  sleep 1
  echo "# skill" > .claude/skills/newskill.md
  git add .claude/
  git commit -q -m "add skill later"
}

setup_synced_repo() {
  rm -rf "$TMP"; mkdir -p "$TMP/.claude/skills"
  cd "$TMP"
  git init -q
  git config user.email test@test.local
  git config user.name test
  echo "# skill" > .claude/skills/x.md
  git add .claude/
  git commit -q -m "add skill"
  sleep 1
  echo "# CLAUDE.md updated after skill" > CLAUDE.md
  git add CLAUDE.md
  git commit -q -m "update CLAUDE"
}

it "detects drift (skill changed after CLAUDE.md)"
setup_drift_repo
out=$(bash "$DRIFT" 2>&1)
if echo "$out" | grep -qE 'drift|устарелым|устаревш'; then pass
else fail "did not detect drift; got:"; echo "$out" | head -5; fi

it "JSON output valid when drift detected"
setup_drift_repo
out=$(bash "$DRIFT" --json 2>&1)
if echo "$out" | python3 -c "import sys, json; d=json.load(sys.stdin); assert d.get('systemMessage')" 2>/dev/null; then pass
else fail "invalid JSON or null systemMessage; got: $out"; fi

it "no drift when CLAUDE.md updated after watched"
setup_synced_repo
out=$(bash "$DRIFT" 2>&1)
if echo "$out" | grep -qE 'актуален|✓'; then pass
else fail "expected no-drift; got: $out"; fi

it "JSON null systemMessage when synced"
setup_synced_repo
out=$(bash "$DRIFT" --json 2>&1)
if echo "$out" | python3 -c "import sys, json; d=json.load(sys.stdin); assert d.get('systemMessage') is None" 2>/dev/null; then pass
else fail "expected null systemMessage; got: $out"; fi

cd "$PROJECT_ROOT"
summary
