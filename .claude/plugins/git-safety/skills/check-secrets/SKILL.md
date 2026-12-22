---
name: check-secrets
description: Прескан staged файлов на секреты (API keys, tokens, passwords, private keys) перед коммитом. Использует gitleaks (если установлен) или fallback grep-эвристики. Блокирует commit если найдено. Триггеры — «проверь секреты», «check secrets», «secret scan», «lefthook fail», «pre-commit hook».
allowed-tools: Bash, Read, Edit
---

# Skill: /git-safety:check-secrets

Wrapper над `.claude/plugins/git-safety/tool/check-secrets.sh` — обязательный
gate перед коммитом.

## Когда применять

- Перед коммитом любых файлов (автоматически через lefthook, если установлен).
- Аудит всего репо на секреты (`--all` mode).
- После вставки чужого текста / email / переписки в док.
- Пользователь сомневается «а не оставил ли где ключ».

## Процедура

### 1. Проверка staged (default — только то что готовится коммитить)

```bash
bash .claude/plugins/git-safety/tool/check-secrets.sh
```

Если найдено → non-zero exit + список файлов + подсказки redaction. **Обход
`--no-verify` запрещён** — редактируем, не игнорируем.

### 2. Аудит всего репо (batch cleanup)

```bash
bash .claude/plugins/git-safety/tool/check-secrets.sh --all
```

Полный скан всех tracked файлов. Медленнее, но exhaustive.

### 3. Fix — redaction

Секрет в докe заменяется на `████` (U+2588). Реальное значение — в:
- `.env` (gitignored)
- SOPS-encrypted файлы (если критично; см. sops + age в deps)
- `.private-vault/secrets.md` (gitignored)

```markdown
# Плохо
Ключ Yandex: AQVN123abcXYZ...

# Хорошо
Ключ Yandex: ████████ (см. .env или .private-vault/secrets.md)
```

## Что сканирует

Если установлен **gitleaks** — используется он (сильнее, широкий каталог правил).
Установка: `brew install gitleaks` (macOS) / `apt install gitleaks` (Linux).

Fallback (без gitleaks) — grep по эвристикам:

- **OpenAI keys** — `sk-...`, `sk-ant-...`
- **AWS** — `AKIA...`, `aws_secret_access_key=...`
- **GitHub PATs** — `ghp_...`, `gho_...`, `ghs_...`
- **Slack tokens** — `xoxb-...`, `xoxp-...`
- **Bearer tokens** — `Bearer <long-string>`
- **PEM private keys** — `-----BEGIN ... PRIVATE KEY-----`
- **Generic** — `api_key=<20+ chars>`, `password="<8+ chars>"`

**Что игнорируется:**
- `████` (уже отредактированное)
- Placeholder значения (`example`, `your-key`, `xxxxxx`, `<placeholder>`, `dummy`, `test-key`)
- Бинарники

## Ложные срабатывания

- **Длинный commit-sha в докe** — regexp может сматчить как token. Fix: wrap в backticks.
- **PGP/SSH fingerprint** — сматчится. Fix: явно префикс `fingerprint:` + backticks.
- **Base64 sample в докe** — если это правда пример, wrap в code-block с языком.

Если ложное — refactor doc (не bypass чек).

## Автоматизация через lefthook

Скопируй пример `.claude/plugins/git-safety/tool/lefthook.yml.example` в корень
как `lefthook.yml` и запусти `lefthook install`. После этого секрет-скан будет
гоняться на КАЖДЫЙ commit (не только из Claude).

```bash
brew install lefthook   # если ещё не стоит
cp .claude/plugins/git-safety/tool/lefthook.yml.example lefthook.yml
lefthook install         # прописывает в .git/hooks/pre-commit
```

## Что нельзя

- **Не bypass через `git commit --no-verify`** — вся идея защиты в том, что нельзя обойти.
- **Не логировать секреты в session-log** (Stop-hook / /log команда) — те же redaction rules.
- **Не удалять check-secrets из lefthook** — если триггерит слишком часто, дело не в защите, а в частой пастe секретов; fix workflow.

## Связанное

- Скрипт: `.claude/plugins/git-safety/tool/check-secrets.sh`
- Lefthook example: `.claude/plugins/git-safety/tool/lefthook.yml.example`
- Соседний скилл: `/git-safety:check-md-drift` (детектит устаревший CLAUDE.md)
- Deps: `gitleaks` (опц., сильнее), `lefthook` (для автоматизации)
