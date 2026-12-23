# syntax=docker/dockerfile:1.7
# Multi-stage: Bun deps → Bun PB export → Node Next.js build → nginx:alpine serve.
# Build-контекст = КОРЕНЬ монорепо. apps/site читает соседние packages/design-system.

# ─── Stage 1: deps (bun — bun.lock fidelity) ────────────────────────────────
FROM oven/bun:1.3-alpine AS deps
WORKDIR /app
# Root workspace manifest + lockfile are required so Bun can resolve workspace:* deps.
COPY package.json bun.lock* ./
COPY apps/site/package.json ./apps/site/
COPY apps/admin/package.json ./apps/admin/
COPY apps/control-plane/package.json ./apps/control-plane/
COPY packages/design-system/package.json ./packages/design-system/
COPY packages/pb-schemas/package.json ./packages/pb-schemas/
RUN bun install --frozen-lockfile --ignore-scripts

# ─── Stage 2: export (PB → JSON snapshots + download photos) ─────────────────
# Запускаем export.ts до Next.js build: loader'ы читают .pb/*.json синхронно.
# PB_URL = публичный https://admin.istokmebel.by — PB должен быть доступен.
FROM oven/bun:1.3-alpine AS exporter
WORKDIR /app/apps/site
COPY apps/site/ /app/apps/site/
COPY --from=deps /app/apps/site/node_modules ./node_modules
# pocketbase is hoisted to root by Bun (shared by site/admin/control-plane); copy both levels
COPY --from=deps /app/node_modules /app/node_modules
# pb-schemas source (dockerignore strips node_modules from build ctx) + its own node_modules (zod)
COPY packages/pb-schemas /app/packages/pb-schemas
COPY --from=deps /app/packages/pb-schemas/node_modules /app/packages/pb-schemas/node_modules
ARG PB_URL=http://127.0.0.1:8090
# Гарантируем наличие папки даже если у товаров нет фото (COPY --from= не терпит absent source)
RUN mkdir -p public/images/pb
RUN PB_URL=$PB_URL bun scripts/pb/export.ts

# ─── Stage 3: build (Node — Next.js native napi modules не работают на Bun) ──
FROM node:22-alpine AS builder
WORKDIR /app/apps/site
COPY apps/site/ /app/apps/site/
# packages/ нужны для @istok/pb-schemas (tsconfig path alias указывает туда).
# SCSS design-system теперь в apps/site/src/shared/design-system/ (ADR-016).
COPY packages/ /app/packages/
# pb-schemas node_modules (zod) stripped by dockerignore — restore from deps stage
COPY --from=deps /app/packages/pb-schemas/node_modules /app/packages/pb-schemas/node_modules
COPY --from=deps /app/apps/site/node_modules /app/apps/site/node_modules
# Bun may hoist some packages to root on Linux; include root node_modules for walkup resolution
COPY --from=deps /app/node_modules /app/node_modules
# PB-снапшоты и скачанные фото из стадии exporter
COPY --from=exporter /app/apps/site/.pb ./.pb
COPY --from=exporter /app/apps/site/public/images/pb ./public/images/pb
ENV NEXT_TELEMETRY_DISABLED=1
# Both .bin dirs ensure next is found regardless of Bun's hoisting (Linux vs macOS may differ).
ENV PATH="/app/apps/site/node_modules/.bin:/app/node_modules/.bin:${PATH}"
# NEXT_PUBLIC_* бакутся в статику на билде — передаются через ARG → ENV.
ARG NEXT_PUBLIC_PB_URL
ENV NEXT_PUBLIC_PB_URL=$NEXT_PUBLIC_PB_URL
# cwd = /app/apps/site → next.config.ts: output:"export" → /app/apps/site/out.
RUN next build --webpack

# ─── Stage 4: serve (nginx:alpine раздаёт static export) ─────────────────────
FROM nginx:alpine AS runner
COPY infra/nginx/container.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/site/out /usr/share/nginx/html
# Файлы скопированные из git могут иметь права 600 — nginx не прочитает.
RUN find /usr/share/nginx/html -type f -exec chmod 644 {} \;
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
