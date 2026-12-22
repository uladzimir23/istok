#!/usr/bin/env bash
# pdf-kit/tool/render.sh — конвертирует Markdown в PDF (+ опц. mobile + DOCX + HTML).
#
# Стек: [mermaid pre-render] → pandoc → HTML со встроенным CSS → Chrome print-to-pdf.
# Всё самодостаточно: CSS, скрипты и (опц.) шрифты лежат рядом с этим файлом.
#
# Использование (из project root):
#   bash .claude/plugins/pdf-kit/tool/render.sh <path-to-md> [--mobile] [--docx] [--eyebrow "TEXT"]
#
# Опции:
#   --mobile         дополнительно собрать *.mobile.pdf (105×165mm)
#   --docx           дополнительно собрать *.docx (диаграммы как PNG для Word)
#   --eyebrow TEXT   подменить eyebrow-метку над заголовком
#   --css PATH       использовать альтернативный CSS (для брендинга проекта)
#   --chrome PATH    путь к Chrome (по умолчанию — macOS default)
#   --qr URL         вставить QR-код в footer (нужен qrencode)
#
# Зависимости:
#   - pandoc 3.x                (brew install pandoc)
#   - Google Chrome             (macOS default) или указать --chrome
#   - mmdc (опц., для mermaid)  (bun install -g @mermaid-js/mermaid-cli)
#   - pdfinfo (опц.)            (brew install poppler)
#   - rsvg-convert (опц.)       (brew install librsvg) — для SVG в DOCX

set -euo pipefail

# ─── Kit-локация (само-детект) ────────────────────────────────────────────
KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CSS_DEFAULT="$KIT_DIR/report.css"
CSS_MOBILE_DEFAULT="$KIT_DIR/report-mobile.css"
PRERENDER="$KIT_DIR/prerender-mermaid.py"

# ─── Аргументы ────────────────────────────────────────────────────────────
INPUT=""
BUILD_MOBILE=0
BUILD_DOCX=0
EYEBROW_OVERRIDE=""
QR_URL=""
CSS="$CSS_DEFAULT"
CSS_OVERLAYS=()
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

usage() {
  sed -n '2,25p' "${BASH_SOURCE[0]}" | sed 's/^# //;s/^#$//'
  exit "${1:-0}"
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mobile)        BUILD_MOBILE=1; shift ;;
    --docx)          BUILD_DOCX=1;   shift ;;
    --eyebrow)       EYEBROW_OVERRIDE="$2"; shift 2 ;;
    --qr)            QR_URL="$2"; shift 2 ;;
    --css)           CSS="$2"; shift 2 ;;
    --overlay-css)   CSS_OVERLAYS+=("$2"); shift 2 ;;
    --chrome)        CHROME="$2"; shift 2 ;;
    -h|--help)       usage 0 ;;
    -*)              echo "✗ unknown option: $1" >&2; usage 1 ;;
    *)               if [[ -z "$INPUT" ]]; then INPUT="$1"; else echo "✗ multiple inputs not supported" >&2; exit 1; fi; shift ;;
  esac
done

[[ -z "$INPUT" ]] && usage 1
[[ ! -f "$INPUT" ]] && { echo "✗ file not found: $INPUT" >&2; exit 1; }
[[ ! -f "$CSS" ]]   && { echo "✗ css not found: $CSS" >&2; exit 1; }

# ─── Проверка внешних зависимостей ────────────────────────────────────────
command -v pandoc >/dev/null 2>&1 || { echo "✗ pandoc not installed (brew install pandoc)" >&2; exit 1; }
[[ -x "$CHROME" ]] || { echo "✗ Chrome not found: $CHROME (--chrome PATH)" >&2; exit 1; }

HAS_MMDC=0
command -v mmdc >/dev/null 2>&1 && HAS_MMDC=1
HAS_RSVG=0
command -v rsvg-convert >/dev/null 2>&1 && HAS_RSVG=1

# ─── Пути к артефактам ────────────────────────────────────────────────────
INPUT_ABS="$(cd "$(dirname "$INPUT")" && pwd)/$(basename "$INPUT")"
BASE="${INPUT_ABS%.md}"
HTML="$BASE.html"
PDF="$BASE.pdf"
DOCX="$BASE.docx"
HTML_MOBILE="$BASE.mobile.html"
PDF_MOBILE="$BASE.mobile.pdf"

WORK_DIR="$(dirname "$INPUT_ABS")"

# ─── Mermaid pre-render (если нужен и mmdc установлен) ────────────────────
HAS_MERMAID=0
grep -q '^```mermaid' "$INPUT" && HAS_MERMAID=1

RENDER_MD="$INPUT_ABS"
CLEANUP_MD=""

if [[ $HAS_MERMAID -eq 1 ]]; then
  if [[ $HAS_MMDC -eq 0 ]]; then
    echo "⚠ найдены mermaid-блоки, но mmdc не установлен — они пойдут как code блоки." >&2
    echo "  установка: bun install -g @mermaid-js/mermaid-cli" >&2
  else
    # Работаем на КОПИИ, чтобы оригинальный .md остался с ```mermaid``` блоками.
    RENDER_MD="$WORK_DIR/.render-$(basename "$BASE").md"
    CLEANUP_MD="$RENDER_MD"
    trap 'rm -f "$CLEANUP_MD"' EXIT
    cp "$INPUT_ABS" "$RENDER_MD"
    echo "▸ pre-render mermaid (SVG)…"
    python3 "$PRERENDER" "$RENDER_MD" svg
    if [[ $BUILD_DOCX -eq 1 && $HAS_RSVG -eq 0 ]]; then
      # DOCX'у нужен PNG (pandoc не встраивает SVG без rsvg-convert).
      # Рендерим из оригинала — в RENDER_MD блоки уже заменены на svg-ссылки.
      echo "▸ дополнительно PNG-версии для DOCX…"
      python3 "$PRERENDER" "$INPUT_ABS" png-sidecar
    fi
  fi
fi

# ─── Eyebrow (метка над заголовком) ───────────────────────────────────────
if [[ -n "$EYEBROW_OVERRIDE" ]]; then
  DOC_EYEBROW="$EYEBROW_OVERRIDE"
else
  # Попробовать git root → относительный путь; иначе — имя папки.
  REPO_ROOT="$(git -C "$WORK_DIR" rev-parse --show-toplevel 2>/dev/null || echo "")"
  if [[ -n "$REPO_ROOT" && "$WORK_DIR" == "$REPO_ROOT"* ]]; then
    DOC_EYEBROW="${WORK_DIR#$REPO_ROOT/}"
  else
    DOC_EYEBROW="$(basename "$WORK_DIR")"
  fi
fi

# ─── Footer со штампом (git sha + branch + дата) ──────────────────────────
STAMP_DATE="$(date +%Y-%m-%d)"
STAMP_SHA="$(git -C "$WORK_DIR" rev-parse --short HEAD 2>/dev/null || echo 'no-git')"
STAMP_BRANCH="$(git -C "$WORK_DIR" rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'no-git')"

HEAD_TMP="$(mktemp -t pdfkit-head.XXXX.html)"
FOOTER_TMP="$(mktemp -t pdfkit-footer.XXXX.html)"
trap 'rm -f "$HEAD_TMP" "$FOOTER_TMP" "$CLEANUP_MD"' EXIT

# Escape single quotes in eyebrow for CSS content.
DOC_EYEBROW_ESC="${DOC_EYEBROW//\'/\\\'}"
cat > "$HEAD_TMP" <<EOF
<style>:root { --doc-eyebrow: '${DOC_EYEBROW_ESC}'; }</style>
EOF

# QR-код в footer, если задан --qr URL и установлен qrencode.
QR_IMG_TAG=""
if [[ -n "$QR_URL" ]]; then
  if command -v qrencode >/dev/null 2>&1; then
    QR_PNG="$(mktemp -t pdfkit-qr.XXXX.png)"
    trap 'rm -f "$HEAD_TMP" "$FOOTER_TMP" "$CLEANUP_MD" "$QR_PNG"' EXIT
    qrencode -o "$QR_PNG" -s 8 -m 1 "$QR_URL" >/dev/null 2>&1
    QR_B64=$(base64 -i "$QR_PNG" | tr -d '\n')
    QR_IMG_TAG="<img class=\"qr\" src=\"data:image/png;base64,${QR_B64}\" alt=\"QR: $QR_URL\">"
  else
    echo "⚠ --qr задан, но qrencode не установлен (brew install qrencode) — пропускаю" >&2
  fi
fi

cat > "$FOOTER_TMP" <<EOF
<footer class="meta-footer">
  <span>${DOC_EYEBROW}</span>
  <span>Собрано <code>${STAMP_DATE}</code> &middot; <code>${STAMP_SHA}</code> &middot; <code>${STAMP_BRANCH}</code></span>
  ${QR_IMG_TAG}
</footer>
<script>
(function(){
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // 1. Mark paragraphs that are a single <strong> child → .sub-h
  document.querySelectorAll('p').forEach(function(p){
    var nodes = Array.from(p.childNodes).filter(function(n){
      return n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim() !== '');
    });
    if (nodes.length === 1 && nodes[0].tagName === 'STRONG') p.classList.add('sub-h');
  });

  // 2. Collect h2/h3 items once
  var h2Idx = 0, h3Idx = 0;
  var headings = Array.from(document.querySelectorAll('h2, h3'));
  var items = headings.map(function(el){
    if (el.tagName === 'H2') { h2Idx++; h3Idx = 0; return { tag:'H2', id:el.id, text:el.textContent.trim(), h2:h2Idx, h3:0 }; }
    h3Idx++; return { tag:'H3', id:el.id, text:el.textContent.trim(), h2:h2Idx, h3:h3Idx };
  });

  // 3. Build #toc-map (print two-column TOC)
  var toc = document.getElementById('toc-map');
  if (!toc) {
    var firstH2 = document.querySelector('h2');
    if (firstH2) {
      toc = document.createElement('div');
      toc.id = 'toc-map';
      firstH2.parentNode.insertBefore(toc, firstH2);
    }
  }
  if (toc) {
    var tocHtml = '<div class="toc-label">Contents</div>';
    items.forEach(function(it){
      var num = it.tag === 'H2' ? String(it.h2).padStart(2,'0') : it.h2+'.'+it.h3;
      var cls = it.tag === 'H2' ? 'toc-h2' : 'toc-h3';
      tocHtml += '<div class="toc-entry '+cls+'">';
      tocHtml += '<span class="toc-num">'+esc(num)+'</span>';
      tocHtml += '<a class="toc-title" href="#'+it.id+'">'+esc(it.text)+'</a>';
      tocHtml += '</div>';
    });
    toc.innerHTML = tocHtml;
  }

  // 4. Build docs-site layout: aside.doc-sidebar + main.doc-content
  var titleEl = document.querySelector('h1.title') || document.querySelector('#title-block-header h1');
  var docTitle = titleEl ? titleEl.textContent.trim() : '';

  var navHtml = docTitle ? '<div class="doc-nav-title">'+esc(docTitle)+'</div>' : '';
  navHtml += '<div class="doc-nav-label">On this page</div>';
  items.forEach(function(it){
    var cls = 'doc-nav-item '+(it.tag === 'H2' ? 'nav-h2' : 'nav-h3');
    navHtml += '<a class="'+cls+'" href="#'+it.id+'">'+esc(it.text)+'</a>';
  });

  var layout = document.createElement('div');
  layout.className = 'doc-layout';

  var sidebar = document.createElement('aside');
  sidebar.className = 'doc-sidebar';
  sidebar.innerHTML = '<nav class="doc-nav">'+navHtml+'</nav>';

  var content = document.createElement('main');
  content.className = 'doc-content';

  while (document.body.firstChild) content.appendChild(document.body.firstChild);
  layout.appendChild(sidebar);
  layout.appendChild(content);
  document.body.appendChild(layout);

  // 5. IntersectionObserver: highlight active section in sidebar
  var navLinks = Array.from(sidebar.querySelectorAll('a.doc-nav-item'));
  if (navLinks.length) navLinks[0].classList.add('active');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        var href = '#'+entry.target.id;
        navLinks.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === href); });
      });
    }, { rootMargin: '-80px 0px -55% 0px', threshold: 0 });
    headings.filter(function(h){ return h.id; }).forEach(function(h){ io.observe(h); });
  }
})();
</script>
EOF

# ─── Pandoc flags (одни для всех выходов) ─────────────────────────────────
PANDOC_FROM='markdown+wikilinks_title_before_pipe+fenced_divs+bracketed_spans+implicit_figures+task_lists+definition_lists'

# Собрать --css флаги: базовый CSS + оверлеи
PANDOC_CSS_FLAGS=("--css=$CSS")
for ov in "${CSS_OVERLAYS[@]+"${CSS_OVERLAYS[@]}"}"; do
  [[ -f "$ov" ]] || { echo "✗ overlay css not found: $ov" >&2; exit 1; }
  PANDOC_CSS_FLAGS+=("--css=$ov")
done

# ─── Step 1: MD → HTML (для desktop PDF) ──────────────────────────────────
echo "▸ pandoc → HTML"
pandoc "$RENDER_MD" \
  -f "$PANDOC_FROM" \
  -o "$HTML" \
  --standalone \
  --embed-resources \
  "${PANDOC_CSS_FLAGS[@]}" \
  --resource-path="$WORK_DIR" \
  --toc --toc-depth=2 \
  --include-in-header="$HEAD_TMP" \
  --include-after-body="$FOOTER_TMP"

# ─── Step 2: HTML → PDF (Chrome headless) ─────────────────────────────────
echo "▸ Chrome → PDF"
"$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-pdf-header-footer \
  --virtual-time-budget=8000 \
  --print-to-pdf="$PDF" \
  "file://$HTML" >/dev/null 2>&1 || { echo "✗ Chrome PDF failed" >&2; exit 1; }

PDF_SIZE=$(stat -f "%z" "$PDF" 2>/dev/null || stat -c "%s" "$PDF")
PDF_PAGES=$(pdfinfo "$PDF" 2>/dev/null | awk '/^Pages:/ {print $2}' || echo "?")
echo "✓ $PDF (${PDF_SIZE} bytes, ${PDF_PAGES} pages)"

# ─── Step 3 (опц.): Mobile PDF ────────────────────────────────────────────
if [[ $BUILD_MOBILE -eq 1 ]]; then
  [[ ! -f "$CSS_MOBILE_DEFAULT" ]] && { echo "⚠ mobile CSS not found, skip"; } || {
    # Chrome print-to-pdf уважает только первое @page правило — склеиваем.
    CSS_MERGED="$(mktemp -t pdfkit-mobile.XXXX.css)"
    trap 'rm -f "$HEAD_TMP" "$FOOTER_TMP" "$CSS_MERGED" "$CLEANUP_MD"' EXIT
    # Порядок: base (без @page) → mobile-default (@page приоритет) → оверлеи (могут переопределить @page)
    awk '/^@page \{/  { in_page=1; next } in_page && /^\}/ { in_page=0; next } in_page { next } { print }' "$CSS" > "$CSS_MERGED"
    cat "$CSS_MOBILE_DEFAULT" >> "$CSS_MERGED"
    for ov in "${CSS_OVERLAYS[@]+"${CSS_OVERLAYS[@]}"}"; do
      cat "$ov" >> "$CSS_MERGED"
    done

    echo "▸ pandoc → HTML (mobile)"
    pandoc "$RENDER_MD" \
      -f "$PANDOC_FROM" \
      -o "$HTML_MOBILE" \
      --standalone \
      --embed-resources \
      --css="$CSS_MERGED" \
      --resource-path="$WORK_DIR" \
      --toc --toc-depth=2 \
      --include-in-header="$HEAD_TMP" \
      --include-after-body="$FOOTER_TMP"

    echo "▸ Chrome → PDF (mobile)"
    "$CHROME" \
      --headless=new \
      --disable-gpu \
      --no-pdf-header-footer \
      --virtual-time-budget=8000 \
      --print-to-pdf="$PDF_MOBILE" \
      "file://$HTML_MOBILE" >/dev/null 2>&1 || { echo "⚠ mobile PDF failed"; }

    if [[ -f "$PDF_MOBILE" ]]; then
      MS=$(stat -f "%z" "$PDF_MOBILE" 2>/dev/null || stat -c "%s" "$PDF_MOBILE")
      MP=$(pdfinfo "$PDF_MOBILE" 2>/dev/null | awk '/^Pages:/ {print $2}' || echo "?")
      echo "✓ $PDF_MOBILE (${MS} bytes, ${MP} pages)"
    fi
  }
fi

# ─── Step 4 (опц.): DOCX ──────────────────────────────────────────────────
if [[ $BUILD_DOCX -eq 1 ]]; then
  # Для DOCX подсовываем PNG-версии диаграмм (если pre-render сгенерил их sidecar'ом).
  RENDER_MD_DOCX="$RENDER_MD"
  if [[ $HAS_MERMAID -eq 1 && $HAS_MMDC -eq 1 && $HAS_RSVG -eq 0 ]]; then
    RENDER_MD_DOCX="$WORK_DIR/.render-docx-$(basename "$BASE").md"
    sed 's|/diagrams/diagram-\([0-9]*\)\.svg|/diagrams/diagram-\1.png|g' "$RENDER_MD" > "$RENDER_MD_DOCX"
    trap 'rm -f "$HEAD_TMP" "$FOOTER_TMP" "$CLEANUP_MD" "$RENDER_MD_DOCX"' EXIT
  fi

  echo "▸ pandoc → DOCX"
  pandoc "$RENDER_MD_DOCX" \
    -f "$PANDOC_FROM" \
    -o "$DOCX" \
    --standalone \
    --resource-path="$WORK_DIR" \
    --toc --toc-depth=1

  if [[ -f "$DOCX" ]]; then
    DS=$(stat -f "%z" "$DOCX" 2>/dev/null || stat -c "%s" "$DOCX")
    echo "✓ $DOCX (${DS} bytes)"
  fi
fi
