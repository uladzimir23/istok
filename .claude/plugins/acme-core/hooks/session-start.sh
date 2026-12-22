#!/usr/bin/env bash
# ─── session-start.sh ────────────────────────────────────────
# Claude Code SessionStart hook. Выполняется один раз при старте сессии.
#
# Задачи:
#   1. Если есть SOPS-encrypted .env файл — расшифровывает в переменные окружения
#      (осторожно: не пишет plaintext в файлы, только в env).
#   2. Печатает project banner (кратко: имя, git status, что за проект).
#
# Безопасность: silent-fail; хук НЕ блокирует запуск Claude.
#
# Env variables которые смотрит:
#   CLAUDE_PROJECT_DIR   — корень проекта (Claude выставляет автоматически)
#   ACME_SOPS_ENV_FILE   — путь до SOPS-env файла (по умолчанию: .env.sops.yaml)

set +e

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
SOPS_FILE="${ACME_SOPS_ENV_FILE:-$PROJECT_DIR/.env.sops.yaml}"

# ── SOPS env (опционально) ────────────────────────────────────────────
if [[ -f "$SOPS_FILE" ]] && command -v sops >/dev/null 2>&1; then
  # sops -d --output-type dotenv → парсим и exportим
  # NB: hook не может напрямую inject env в Claude session, но может создать
  # файл-указатель для интегрированных скриптов. Пока — просто notice.
  echo "▸ [acme-core:session-start] SOPS env detected: $SOPS_FILE (расшифруй руками при необходимости)"
fi

# ── project banner ────────────────────────────────────────────────────
PROJECT_NAME="$(basename "$PROJECT_DIR")"
GIT_STATUS=""
if [[ -d "$PROJECT_DIR/.git" ]]; then
  cd "$PROJECT_DIR" 2>/dev/null || exit 0
  BRANCH="$(git symbolic-ref --short HEAD 2>/dev/null || echo '(detached)')"
  DIRTY_COUNT="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
  GIT_STATUS=" · branch=$BRANCH"
  [[ "$DIRTY_COUNT" -gt 0 ]] && GIT_STATUS+=" · dirty=$DIRTY_COUNT"
fi

echo "▸ [acme-core] project=$PROJECT_NAME$GIT_STATUS"

exit 0
