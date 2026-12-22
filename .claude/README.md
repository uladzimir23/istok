# `.claude/` — конфиг Claude Code для istok

**Плагинная архитектура** (Anthropic plugin model). Каждый плагин =
самосодержащийся модуль (skills + commands + agents + hooks), namespaced
`/<plugin>:<skill>`.

## Раскладка

```
.claude/
├── README.md                 ← этот файл (гид по структуре)
├── settings.json             permissions + hooks (commit'ится)
├── settings.local.json       личные override'ы (gitignored) — опц.
├── .claude-plugin/
│   └── marketplace.json      каталог плагинов
├── .repo-core-version        метаданные установки
├── agents/                   ★ subagent definitions (Claude Code native)
├── commands/                 ★ slash commands (Claude Code native)
├── plugins/                  ★ изолированные модули (для skills + tools)
│   ├── acme-core/            методология: 7 skills + 13 cmds + 4 agents + hooks
│   ├── pdf-kit/              рендер PDF: 4 skills + 2 cmds + 1 agent + tool/
│   ├── git-safety/           check-secrets, check-md-drift + tool/ (lefthook config)
│   └── istok-core/           проект-специфик: pocketbase, scss-modules, snapshot, multi-audience-docs
└── scripts/                  ★ dev-tooling (check-all.sh, check-plugin-paths.sh)
```

## Принципы

- **Изоляция через плагины** — skills организованы по плагинам; agents и commands живут
  в `.claude/agents/` и `.claude/commands/` (native Claude Code discovery).
- **Least-privilege агентам** — явный `tools`, `model` по задаче.
- **Progressive disclosure скиллам** — SKILL.md краткий, детали/скрипты раскрываются по нужде.
- **CLAUDE.md концизный** — если сомневаешься класть ли туда, лучше сделай skill.
- **Секреты — НЕ в settings/.mcp** → `.env` / `.vault-private/secrets.md`.

## Как добавить skill

```
.claude/plugins/acme-core/skills/my-skill/SKILL.md
```

## Как добавить command

```
.claude/commands/my-cmd.md
```

## Как добавить agent

```
.claude/agents/my-agent.md
```

## Локальные overrides

`.claude/settings.local.json` — **gitignored**, для личных overrides permissions.
