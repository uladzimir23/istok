#!/usr/bin/env bash
# tests/test-render.sh — smoke test for pdf-kit/tool/render.sh
set -uo pipefail
source "$(dirname "$0")/_lib.sh"

RENDER="$PLUGIN_DIR/tool/render.sh"

echo "▸ render.sh smoke tests"

it "--help exits 0 and shows usage"
out=$(bash "$RENDER" --help 2>&1)
if [[ $? -eq 0 ]] && echo "$out" | grep -q "Использование"; then pass
else fail "help failed or missing usage"; fi

it "no input file → exits 1"
bash "$RENDER" >/dev/null 2>&1
[[ $? -eq 1 ]] && pass || fail "expected exit=1 without input"

# Реальный рендер — только если pandoc + chrome установлены
if ! command -v pandoc >/dev/null 2>&1; then
  echo "  ${YELLOW}⚠${RESET} pandoc не установлен — пропускаю реальный рендер"
  summary
fi
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [[ ! -x "$CHROME" ]]; then
  echo "  ${YELLOW}⚠${RESET} Chrome не найден — пропускаю реальный рендер"
  summary
fi

it "renders fixture .md → .pdf exists and non-empty"
TMP="$(mktemp -d -t render-test.XXXX)"
cp "$FIXTURES/report-fixture.md" "$TMP/report.md"
bash "$RENDER" "$TMP/report.md" >/dev/null 2>&1
result=$?
if [[ $result -eq 0 ]] && [[ -s "$TMP/report.pdf" ]]; then pass
else fail "render failed (exit=$result) or PDF empty"; fi
rm -rf "$TMP"

summary
