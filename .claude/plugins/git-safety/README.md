# plugin: git-safety

Git + секреты: **secret-scan** (gitleaks / grep-fallback) + **md-drift** проверка + готовый **lefthook** config для автоматизации на pre-commit.

**Изолированный модуль** (Anthropic plugin model): свои skills + bundled `tool/`, namespaced `/git-safety:<skill>`.

| Часть | Что |
|---|---|
| `skills/check-secrets/SKILL.md` | Скан stage'нутых файлов на секреты перед commit |
| `skills/check-md-drift/SKILL.md` | Детект расхождения между CLAUDE.md и кодом |
| `tool/check-secrets.sh` | Реализация скана (gitleaks-first, grep-fallback) |
| `tool/check-md-drift.sh` | Реализация drift-детектора (JSON или human output) |
| `tool/lefthook.yml.example` | Готовый lefthook-конфиг для pre-commit + commit-msg |

## Быстрый старт — автоматизация pre-commit

```bash
# 1. Установи lefthook (менеджер git hooks)
brew install lefthook

# 2. Опц. — установи gitleaks для сильного секрет-скана (иначе fallback на grep)
brew install gitleaks

# 3. Скопируй пример конфига и активируй
cp .claude/plugins/git-safety/tool/lefthook.yml.example lefthook.yml
lefthook install

# → .git/hooks/pre-commit теперь запускает check-secrets на КАЖДЫЙ commit
#   (не только из Claude Code — из IDE, из терминала, отовсюду)
```

## Deps (опциональные)

- `gitleaks` — сильный секрет-скан (`brew install gitleaks` / `apt install gitleaks`)
- `lefthook` — git hooks manager (`brew install lefthook`)
- `sops`, `age` — для шифрования реальных секретов (не входит в scan, но соседний паттерн)
