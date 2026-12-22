---
name: render-pdf
description: >
  Прогнать .md через pdf-kit → PDF (+ опц. mobile-PDF + DOCX). Стек: pandoc → HTML
  со встроенным CSS → Chrome print-to-pdf. Mermaid-блоки авто-рендерятся в SVG до pandoc.
triggers:
  - 'сделай pdf'
  - 'сгенерируй pdf'
  - 'сгенерировать pdf'
  - 'конвертируй в pdf'
  - 'pdf отчёт'
  - 'render pdf'
  - 'render this'
  - 'export to pdf'
  - 'pdf этого'
---

# Skill: render-pdf

## Когда применять

- Пользователь просит превратить существующий `.md` в PDF.
- После создания отчёта (audit, brief, спека) хочется поделиться в мессенджере.
- Нужен снапшот состояния (session-log, дэшборд, roadmap) для отправки клиенту.

**НЕ применять для:**
- Рабочих `.md`, которые живут в Obsidian и не нужны как PDF.
- Внутренних CLAUDE.md, README и т.п. — они читаются в git-репе, PDF избыточен.

## Команда

```bash
bash .claude/plugins/pdf-kit/tool/render.sh <path-to-md>            # только PDF (по умолчанию)
bash .claude/plugins/pdf-kit/tool/render.sh <path> --mobile         # + узкий PDF для телефона
bash .claude/plugins/pdf-kit/tool/render.sh <path> --docx           # + редактируемая Word-версия
bash .claude/plugins/pdf-kit/tool/render.sh <path> --mobile --docx  # всё сразу
```

## Как выбрать флаги

- **--mobile:** если документ длинный (> 5 стр) и клиент будет читать с телефона.
- **--docx:** если клиент захочет вносить правки (не только читать).
- **--eyebrow "TEXT":** для брендированной метки в шапке (по умолчанию — путь до
  папки от git-корня).
- **--css PATH:** если нужно применить брендированный CSS клиента (создаётся
  копированием базового `report.css`, правкой `:root`-токенов).

## Что получится

Рядом с `.md`:
- `<name>.pdf` — A4 desktop
- `<name>.mobile.pdf` — 105×165 мм (с `--mobile`)
- `<name>.docx` — редактируемая (с `--docx`)
- `<name>.html` — always (preview)
- `diagrams/` — если есть mermaid-блоки

## После рендера

Открой PDF в дефолтном вьювере:
```bash
open <name>.pdf
```

## Если рендер упал

Обычно — mermaid-синтаксис. Активируй skill `fix-mermaid` (триггер «диаграмма не
рендерится») или проверь 4 частые ошибки:
1. `@` / `<b>` / `<br/>` в неквотированных лейблах → `["...."]`.
2. Метка dashed-стрелки без пробелов вокруг → `A -. text .-> B`.
3. Точки в метках (`опц.`) → парсер путает с концом стрелки.
4. Backticks в лейбле → escape или переформулировать.

## Связанное

- `.claude/plugins/pdf-kit/tool/render.sh` — сам скрипт
- `.claude/plugins/pdf-kit/tool/report.css` — базовый CSS (для брендированного клона см. флаг `--css`)
- Skill `fix-mermaid` — для отладки диаграмм
- Skill `new-report` — если нужен свежий отчёт с нуля
