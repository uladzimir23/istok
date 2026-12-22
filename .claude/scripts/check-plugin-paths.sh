#!/usr/bin/env bash
# .claude/scripts/check-plugin-paths.sh — валидация плагиновых paths
#
# Что делает:
#   Скaнирует все .claude/plugins/*/{commands,skills,agents,tool}/*.{md,sh}
#   Детектит ghost refs (явно устаревшие пути — docs/42 - Decisions/,
#   docs/50 - Specs/, .methodology/, templates/docs/ и т.п.)
#   Exit 0 = все paths актуальны, exit 1 = ghost найден
#
# Проверка существования missing paths выключена (слишком шумно на placeholder'ах
# типа docs/40 - Architecture/42 - ADR/00 - Proposed/ADR-NNN <title>.md).
#
# Usage:
#   bash .claude/scripts/check-plugin-paths.sh         # human output
#   bash .claude/scripts/check-plugin-paths.sh --json  # JSON {systemMessage: "..."}

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$PROJECT_ROOT"

JSON_MODE=0
[[ "${1:-}" == "--json" ]] && JSON_MODE=1

RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; BOLD=$'\033[1m'; RESET=$'\033[0m'

python3 - "$JSON_MODE" <<'PYEOF'
import os, re, json, sys

JSON_MODE = sys.argv[1] == "1"

# Known ghost paths — явно устаревшие (regex-friendly)
GHOST_PATTERNS = {
    r'docs/42 - Decisions': 'moved to docs/40 - Architecture/42 - ADR (2026-09-25)',
    r'docs/05 - Vision': 'не существует (upstream repo-core artifact)',
    r'docs/10 - Reference': 'moved to docs/50 - Reference (2026-10-03)',
    r'docs/50 - Specs': 'moved to docs/40 - Architecture/41 - Specs (2026-10-03)',
    r'templates/docs/': 'wrong path, use docs/80 - Templates/',
    r'templates/reports/verified': 'не существует (unified в docs/80 - Templates/report.md)',
    r'templates/reports/experimental': 'не существует (unified)',
    r'\.methodology/': 'не существует (upstream repo-core artifact)',
    r'/snapshot\.md': 'command deleted 2026-10-03',
    r'/audit-diff\.md': 'command deleted 2026-10-03',
}

# Scan plugin files
plugin_files = []
for root, dirs, files in os.walk('.claude/plugins'):
    for f in files:
        if not (f.endswith('.md') or f.endswith('.sh')):
            continue
        full = os.path.join(root, f)
        parts = full.split(os.sep)
        if any(p in parts for p in ['commands', 'skills', 'agents', 'tool']):
            plugin_files.append(full)

plugin_files.sort()
ghost_hits = []

for fpath in plugin_files:
    try:
        with open(fpath, 'r', encoding='utf-8') as fh:
            content = fh.read()
    except Exception:
        continue
    for pattern, reason in GHOST_PATTERNS.items():
        matches = re.findall(pattern, content)
        if matches:
            # Count non-negative mentions — exclude lines starting with "~~" (deleted)
            # or containing "ghost" / "no longer" / "deprecated" / "removed" markers
            lines_with_match = [l for l in content.split('\n') if re.search(pattern, l)]
            real_matches = []
            for line in lines_with_match:
                low = line.lower()
                # Skip negative mentions
                if any(skip in low for skip in [
                    'ghost', 'no longer', 'deprecated', 'removed', '~~',
                    'было:', 'раньше', 'legacy', 'не существ', 'moved', 'moved to',
                    'не используй', 'wrong path', 'переехал', 'удал', 'ssh skip'
                ]):
                    continue
                real_matches.append(line.strip())
            if real_matches:
                ghost_hits.append({
                    'file': fpath,
                    'pattern': pattern,
                    'reason': reason,
                    'count': len(real_matches),
                    'sample': real_matches[0][:100],
                })

total_ghost = len(ghost_hits)

if JSON_MODE:
    if total_ghost == 0:
        sys.exit(0)
    report = f'Plugin paths drift detected ({total_ghost} ghost refs):\n'
    for h in ghost_hits:
        report += f"  {h['file']}: '{h['pattern']}' — {h['reason']} ({h['count']}x)\n"
    report += '\nRun bash .claude/scripts/check-plugin-paths.sh for details.'
    print(json.dumps({'systemMessage': report}))
    sys.exit(1)

RED = '\033[31m'; GREEN = '\033[32m'; BOLD = '\033[1m'; RESET = '\033[0m'

if total_ghost == 0:
    print(f'{GREEN}✓{RESET} All plugin paths OK (checked {len(plugin_files)} files, 0 ghost refs)')
    sys.exit(0)

print(f'{RED}✗{RESET} Plugin paths drift ({total_ghost} ghost refs):')
print()
for h in ghost_hits:
    print(f"  {BOLD}{h['file']}{RESET}")
    print(f"    pattern: '{h['pattern']}' — {h['reason']}")
    print(f"    count:   {h['count']}")
    print(f"    sample:  {h['sample']}")
    print()
print('Fix ghost refs или добавь негативное упоминание (ghost / deprecated / removed / ~~).')
sys.exit(1)
PYEOF
