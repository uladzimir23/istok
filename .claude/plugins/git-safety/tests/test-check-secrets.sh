#!/usr/bin/env bash
# tests/test-check-secrets.sh — smoke test for git-safety/tool/check-secrets.sh
set -uo pipefail
source "$(dirname "$0")/_lib.sh"

CHECK="$PLUGIN_DIR/tool/check-secrets.sh"

echo "▸ check-secrets.sh smoke tests"

# Настраиваем tmp git-репо, тк скрипт требует git
TMP="$(mktemp -d -t check-secrets-test.XXXX)"
trap 'rm -rf "$TMP"' EXIT

setup_repo() {
  rm -rf "$TMP"; mkdir -p "$TMP"
  cd "$TMP"
  git init -q
  git config user.email test@test.local
  git config user.name test
}

it "clean file passes (--all)"
setup_repo
cp "$FIXTURES/file-clean.md" clean.md
git add clean.md
out=$(bash "$CHECK" --all 2>&1)
if echo "$out" | grep -qE 'секретов не найдено|нет findings|no leaks found'; then pass
else fail "expected clean pass, got:"; echo "$out" | tail -5; fi

it "file-with-secret triggers detection (--all)"
setup_repo
cp "$FIXTURES/file-with-secret.md" secret.md
git add secret.md
bash "$CHECK" --all >/tmp/.cs-out 2>&1
exit_code=$?
if [[ $exit_code -ne 0 ]]; then pass
else fail "expected non-zero exit on planted secret, got 0. Output:"; cat /tmp/.cs-out | tail -5; fi

it "staged mode catches secret in staged file"
setup_repo
cp "$FIXTURES/file-with-secret.md" secret.md
git add secret.md
bash "$CHECK" >/tmp/.cs-out 2>&1
if [[ $? -ne 0 ]]; then pass
else fail "staged mode did not catch secret"; cat /tmp/.cs-out | tail -5; fi

it "exit 2 when not in git repo"
NON_GIT="$(mktemp -d -t not-git.XXXX)"
cd "$NON_GIT"
bash "$CHECK" >/dev/null 2>&1
if [[ $? -eq 2 ]]; then pass
else fail "expected exit=2 outside git, got $?"; fi
rm -rf "$NON_GIT"

it "fresh-clone --all: 0 findings (excludes fixtures + self-refs)"
FRESH="$(mktemp -d -t fresh-clone.XXXX)"
rsync -aq --exclude='.git' --exclude='node_modules' --exclude='.private-vault' \
  --exclude='.env.local' --exclude='pb_data' \
  "$PROJECT_ROOT/" "$FRESH/"
cd "$FRESH"
git init -q
git config user.email test@local
git config user.name test
git add -A >/dev/null 2>&1
out=$(bash "$CHECK" --all 2>&1)
result=$?
cd "$PROJECT_ROOT"
rm -rf "$FRESH"
if [[ $result -eq 0 ]] && echo "$out" | grep -q "секретов не найдено"; then pass
else
  fail "expected 0 findings on fresh clone, got exit=$result"
  echo "$out" | tail -8 | sed 's/^/    /'
fi

cd "$PROJECT_ROOT"
summary
