---
name: add-tool
description: >
  Провести по 5-шаговой процедуре добавления нового инструмента image-generation
  в pipeline pdf-kit (Playwright screenshots, Vega-Lite графики, Silicon code-shots,
  PlantUML, drawio, Excalidraw и т.д.).
triggers:
  - 'добавить инструмент'
  - 'новый инструмент image-gen'
  - 'добавить prerender'
  - 'интегрировать playwright'
  - 'добавить vega-lite'
  - 'добавить silicon'
---

# Skill: add-tool

## Когда применять

- Пользователь хочет добавить новый источник картинок в PDF (screenshot,
  data-chart, code-shot, диаграмму не-mermaid).
- В roadmap плагина (см. `.claude/plugins/pdf-kit/tool/` — раздел P1/P2 в README
  когда появится) есть инструмент — время реализовать.

## Универсальный паттерн (5 шагов)

Все инструменты интегрируются одинаково — это отработано на mermaid.

### Шаг 1. Определи директиву в MD

Fenced code с языком-меткой:

    ```<tool-name>
    ...параметры или контент...
    ```

Примеры:
- `screenshot` — URL + viewport + wait для Playwright
- `vega-lite` — Vega-Lite JSON
- `silicon` — код + язык + тема
- `plantuml` — PlantUML DSL

### Шаг 2. Напиши `prerender-<tool>.py`

Копируй `prerender-mermaid.py` как шаблон. Три обязательные части:

1. Найти все fenced-блоки нужного языка (regex по ` ```<tool>\n(.*?)``` `).
2. Для каждого — запустить внешний CLI, сохранить `diagrams/<tool>-NN.svg`
   (+ `.png` для DOCX через второй прогон в mode='png-sidecar').
3. Переписать `.md`, заменив блок на `![...](absolute-path)`.

### Шаг 3. Прописать вызов в `render.sh`

В секции pre-render, после mermaid, добавить условный вызов:

```bash
HAS_TOOL=0
grep -q '^```<tool>' "$INPUT" && HAS_TOOL=1
if [[ $HAS_TOOL -eq 1 ]]; then
  echo "▸ pre-render <tool>…"
  python3 "$KIT_DIR/prerender-<tool>.py" "$RENDER_MD" svg
  if [[ $BUILD_DOCX -eq 1 ]]; then
    python3 "$KIT_DIR/prerender-<tool>.py" "$INPUT_ABS" png-sidecar
  fi
fi
```

### Шаг 4. Добавить пример в `examples/`

Создать `examples/with-<tool>/`:
- `<tool>.md` — с 2-3 примерами использования директивы
- Прогон через `render.sh` должен пройти без ошибок

### Шаг 5. Обновить документацию

- `README.md` — упомянуть инструмент в секции «Что умеет из коробки»
- `docs/formats-and-tools.md` — вычеркнуть из roadmap, добавить в «используем»
- `.claude/settings.json` — разрешить бинарник в permissions
- `CLAUDE.md` — если у инструмента есть свои грабли, дописать в «Дисциплина»

## Готовые инструменты (roadmap)

Из `docs/formats-and-tools.md`, P1:

| Директива | Внешний CLI | Установка |
|---|---|---|
| ` ```screenshot ` | Playwright | `bun install playwright && playwright install chromium` |
| ` ```vega-lite ` | vl-convert | `cargo install vl-convert` или npm |
| ` ```silicon ` | silicon (Rust) | `brew install silicon` |
| ` ```plantuml ` | plantuml.jar | `brew install plantuml` |
| ` ```drawio ` | drawio-desktop CLI | `brew install drawio` |
| ` ```d2 ` | d2 CLI | `brew install d2` |

## Что НЕ делать

- Не создавать директиву без внешнего CLI — если инструмент требует HTTP-API с
  оплатой, обсудить с пользователем прежде.
- Не забыть про DOCX-fallback (PNG-sidecar), иначе Word покажет пусто.
- Не встраивать логику в `render.sh` без отдельного `prerender-<tool>.py` — kit
  должен масштабироваться добавлением файла, не расширением bash.

## Связанное

- `.claude/plugins/pdf-kit/tool/prerender-mermaid.py` — референс-реализация
- `.claude/plugins/pdf-kit/tool/render.sh` — куда встраивается вызов
