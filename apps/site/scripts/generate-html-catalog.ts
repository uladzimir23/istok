/**
 * Генерирует HTML-каталог со всеми товарами из content/products/.
 * Запуск: cd apps/site && bun scripts/generate-html-catalog.ts
 * Результат: scripts/output/Каталог_Исток-мебель.html
 */
import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";

const CONTENT = path.resolve(process.cwd(), "..", "..", "content");
const OUTPUT_DIR = path.resolve(process.cwd(), "scripts", "output");
const OUT_FILE = path.join(OUTPUT_DIR, "Каталог_Исток-мебель.html");

// ── Types ─────────────────────────────────────────────────────────────────────

interface Dim { length: number; width: number; height: number }
interface BedDim { length: number; width: number }
interface Size { slug: string; totalDimensions: Dim; bedDimensions?: BedDim }
interface MediaItem { src: string; alt: string }
interface ColorItem { name: string; hex: string }
interface PricingTier { slug: string; label: string; priceByn: number; description?: string }

interface Product {
  slug: string;
  category: string;
  subcategory?: string;
  brand: string;
  name: string;
  summary?: string;
  sizes?: Size[];
  materials?: string[];
  colors?: ColorItem[];
  options?: string[];
  gallery?: MediaItem[];
  hero?: MediaItem;
  priceByn?: number;
  pricingTiers?: PricingTier[];
  published?: boolean;
  indexable?: boolean;
  updatedAt?: string;
}

// ── Loader ────────────────────────────────────────────────────────────────────

function loadProducts(): Product[] {
  const out: Product[] = [];
  function walk(dir: string) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile() && e.name.endsWith(".mdx")) {
        const { data } = matter(fs.readFileSync(full, "utf8"));
        out.push(data as Product);
      }
    }
  }
  walk(path.join(CONTENT, "products"));
  return out;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatDim(d: Dim): string {
  if (!d || (d.length <= 1 && d.width <= 1 && d.height <= 1)) return "—";
  return `${d.length} × ${d.width} × ${d.height}`;
}

function productUrl(p: Product): string {
  if (p.category === "chairs") return `/kresla/${p.slug}/`;
  if (p.category === "cabinets") {
    const sub = p.subcategory;
    if (sub === "komody") return `/komody/${p.slug}/`;
    if (sub === "stoly") return `/stoly/${p.slug}/`;
    if (sub === "stelazhi") return `/stelazhi/${p.slug}/`;
    if (sub === "shkafy") return `/shkafy/${p.slug}/`;
    if (sub === "spalnya") return `/spalnya/${p.slug}/`;
  }
  return `/${p.slug}/`;
}

function colorSwatches(colors: ColorItem[]): string {
  if (!colors || colors.length === 0) return `<span class="muted">—</span>`;
  return `<div class="swatches">${colors.map((c) =>
    `<span class="swatch" style="background:${c.hex}" title="${esc(c.name)}"></span>`
  ).join("")}</div>`;
}

function tiersTable(tiers: PricingTier[]): string {
  if (!tiers || tiers.length === 0) return "";
  return `<table class="tiers-table">
    ${tiers.map((t) => `<tr>
      <td class="tier-name">${esc(t.label)}</td>
      <td class="tier-price">${t.priceByn.toLocaleString("ru-RU")} ₽</td>
    </tr>`).join("")}
  </table>`;
}

// ── Row renderer ──────────────────────────────────────────────────────────────

function productRow(p: Product): string {
  const url = productUrl(p);
  const realSizes = (p.sizes ?? []).filter(
    (s) => s.totalDimensions && !(s.totalDimensions.length <= 1 && s.totalDimensions.width <= 1 && s.totalDimensions.height <= 1)
  );

  const sizeCell = realSizes.length === 0
    ? `<span class="muted">уточнить</span>`
    : realSizes.map((s) => {
        const bed = s.bedDimensions
          ? `<span class="bed-badge">${s.bedDimensions.width}×${s.bedDimensions.length}</span>`
          : "";
        return `<div class="size-line">${bed}<span>${formatDim(s.totalDimensions)}</span></div>`;
      }).join("");

  const matList = (p.materials ?? []).length > 0
    ? `<ul class="inline-list">${(p.materials ?? []).map((m) => `<li>${esc(m)}</li>`).join("")}</ul>`
    : `<span class="muted">—</span>`;

  const photoCount = (p.gallery ?? []).length;
  const tiers = p.pricingTiers ?? [];

  const priceBlock = tiers.length > 0
    ? `<div class="base-price">от ${(p.priceByn ?? 0).toLocaleString("ru-RU")} BYN</div>${tiersTable(tiers)}`
    : p.priceByn
    ? `<div class="base-price">${p.priceByn.toLocaleString("ru-RU")} BYN</div>`
    : `<span class="muted">по запросу</span>`;

  const statusDot = p.published === false
    ? `<span class="dot dot-draft" title="Черновик"></span>`
    : `<span class="dot dot-live" title="Опубликован"></span>`;

  const photoTag = photoCount > 0
    ? `<span class="tag tag-photo">${photoCount} фото</span>`
    : `<span class="tag tag-nophoto">нет фото</span>`;

  // data attributes for JS search/filter
  const dataAttrs = `data-name="${esc(p.name.toLowerCase())}" data-slug="${esc(p.slug)}" data-cat="${esc(p.category)}" data-sub="${esc(p.subcategory ?? "")}"`;

  return `<tr class="product-row" ${dataAttrs}>
    <td class="cell-id">
      ${statusDot}
      <div class="slug-wrap">
        <code class="slug">${esc(p.slug)}</code>
        <a href="https://istokmebel.by${url}" class="url-link" target="_blank">${esc(url)}</a>
      </div>
      ${photoTag}
    </td>
    <td class="cell-name">
      <strong>${esc(p.name)}</strong>
      ${p.summary ? `<p class="summary">${esc(p.summary)}</p>` : ""}
    </td>
    <td class="cell-size">${sizeCell}</td>
    <td class="cell-mat">${matList}</td>
    <td class="cell-colors">${colorSwatches(p.colors ?? [])}</td>
    <td class="cell-price">${priceBlock}</td>
  </tr>`;
}

// ── Section ───────────────────────────────────────────────────────────────────

function thead(): string {
  return `<thead><tr>
    <th>Артикул</th>
    <th>Название</th>
    <th>Габариты, мм</th>
    <th>Материалы</th>
    <th>Цвета</th>
    <th>Цена, BYN</th>
  </tr></thead>`;
}

function section(id: string, title: string, accent: string, products: Product[], subtitle?: string): string {
  if (products.length === 0) return "";
  const rows = products.map(productRow).join("");
  return `
<section class="cat-section" id="${id}" data-section="${id}" style="--accent:${accent}">
  <div class="section-head">
    <div class="section-title-row">
      <h2>${esc(title)}</h2>
      <span class="section-count">${products.length}</span>
      ${subtitle ? `<span class="section-sub">${esc(subtitle)}</span>` : ""}
    </div>
    <button class="collapse-btn" data-target="${id}-body" aria-expanded="true">▾</button>
  </div>
  <div class="section-body" id="${id}-body">
    <div class="table-scroll">
      <table>
        ${thead()}
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</section>`;
}

function subSection(title: string, products: Product[], parentId: string): string {
  if (products.length === 0) return "";
  const id = `${parentId}-${title.replace(/\s+/g, "-").toLowerCase()}`;
  const rows = products.map(productRow).join("");
  return `
  <div class="sub-section" id="${id}">
    <div class="sub-head">
      <h3>${esc(title)}</h3>
      <span class="sub-count">${products.length}</span>
    </div>
    <div class="table-scroll">
      <table>
        ${thead()}
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>`;
}

// ── CSS ───────────────────────────────────────────────────────────────────────

const CSS = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  --mono: ui-monospace, "SF Mono", "Cascadia Code", Menlo, monospace;
  --text: #0f0f0f;
  --text2: #555;
  --text3: #999;
  --border: #e5e5e5;
  --bg: #f6f6f6;
  --surface: #ffffff;
  --radius: 8px;
  --accent: #3b82f6;
}

html { font-size: 13px; }
body {
  font-family: var(--font);
  color: var(--text);
  background: var(--bg);
  line-height: 1.5;
  padding: 0 0 64px;
}

/* ── Top bar ── */
.topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255,255,255,0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 24px;
}
.topbar-brand { font-weight: 700; font-size: 13px; letter-spacing: .04em; white-space: nowrap; }
.topbar-brand span { color: var(--text3); font-weight: 400; margin-left: 6px; font-size: 11px; }
.search-wrap { flex: 1; max-width: 320px; position: relative; }
.search-wrap svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text3); pointer-events: none; }
#search { width: 100%; padding: 7px 10px 7px 32px; border: 1px solid var(--border); border-radius: 6px; font-size: 12px; font-family: var(--font); background: var(--bg); outline: none; }
#search:focus { border-color: #aaa; background: #fff; }
.filter-row { display: flex; gap: 6px; }
.filter-btn {
  padding: 5px 12px; border: 1px solid var(--border); border-radius: 6px;
  font-size: 11px; font-family: var(--font); cursor: pointer;
  background: var(--bg); color: var(--text2); transition: all .15s;
}
.filter-btn:hover { border-color: #aaa; color: var(--text); }
.filter-btn.active { background: var(--text); color: #fff; border-color: var(--text); }
.topbar-actions { margin-left: auto; display: flex; gap: 8px; }
.icon-btn {
  padding: 6px 10px; border: 1px solid var(--border); border-radius: 6px;
  font-size: 11px; font-family: var(--font); cursor: pointer;
  background: var(--surface); color: var(--text2); display: flex; align-items: center; gap: 5px;
}
.icon-btn:hover { background: var(--bg); }
#no-results { display: none; text-align: center; padding: 48px 24px; color: var(--text3); font-size: 14px; }

/* ── Page header ── */
.page-header {
  background: #111;
  color: #fff;
  padding: 36px 32px 28px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.page-header h1 { font-size: 28px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; }
.page-header .meta { font-size: 12px; color: #888; margin-top: 8px; }
.page-header .meta a { color: #888; }
.stats { display: flex; gap: 24px; }
.stat { text-align: right; }
.stat-num { font-size: 28px; font-weight: 700; line-height: 1; }
.stat-label { font-size: 11px; color: #888; margin-top: 2px; text-transform: uppercase; letter-spacing: .06em; }

/* ── Layout ── */
.main { max-width: 1400px; margin: 0 auto; padding: 24px 24px 0; display: flex; flex-direction: column; gap: 16px; }

/* ── Section ── */
.cat-section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-top: 3px solid var(--accent);
  border-radius: var(--radius);
  overflow: hidden;
}
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  gap: 12px;
}
.section-title-row { display: flex; align-items: center; gap: 10px; }
.section-head h2 { font-size: 16px; font-weight: 600; }
.section-count {
  background: var(--accent);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}
.section-sub { font-size: 12px; color: var(--text3); }
.collapse-btn {
  background: none; border: 1px solid var(--border); border-radius: 4px;
  width: 28px; height: 28px; cursor: pointer; font-size: 13px; color: var(--text2);
  display: flex; align-items: center; justify-content: center;
  transition: transform .2s;
  flex-shrink: 0;
}
.collapse-btn.collapsed { transform: rotate(-90deg); }
.section-body { }
.section-body.hidden { display: none; }

/* ── Sub-section ── */
.sub-section { border-top: 1px solid var(--border); }
.sub-head {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 20px 8px;
}
.sub-head h3 { font-size: 13px; font-weight: 500; color: var(--text2); }
.sub-count {
  background: #e5e5e5; color: var(--text2);
  font-size: 10px; font-weight: 700;
  padding: 1px 6px; border-radius: 999px;
}

/* ── Table ── */
.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
thead tr { background: #fafafa; border-bottom: 1px solid var(--border); }
th {
  text-align: left;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .07em;
  color: var(--text3);
  padding: 8px 12px;
  white-space: nowrap;
}
td { padding: 12px; vertical-align: top; border-bottom: 1px solid #f0f0f0; }
tr.product-row:last-child td { border-bottom: none; }
tr.product-row:hover td { background: #fafafa; }
tr.product-row.hidden { display: none; }

/* ── Column widths ── */
.cell-id    { width: 160px; }
.cell-name  { width: 240px; }
.cell-size  { width: 180px; }
.cell-mat   { width: 220px; }
.cell-colors { width: 120px; }
.cell-price { width: 180px; }

/* ── Cell content ── */
.dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; flex-shrink: 0; }
.dot-live { background: #22c55e; }
.dot-draft { background: #f59e0b; }
.cell-id { }
.slug-wrap { margin-top: 2px; }
code.slug { font-family: var(--mono); font-size: 11px; color: #333; background: #f0f0f0; padding: 1px 5px; border-radius: 3px; }
.url-link { display: block; font-family: var(--mono); font-size: 10px; color: #0066cc; text-decoration: none; word-break: break-all; margin-top: 3px; }
.url-link:hover { text-decoration: underline; }
.cell-name strong { font-size: 13px; font-weight: 600; }
.summary { font-size: 11px; color: var(--text3); margin-top: 4px; line-height: 1.4; }
.tag { display: inline-block; font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 999px; margin-top: 6px; }
.tag-photo { background: #dbeafe; color: #1d4ed8; }
.tag-nophoto { background: #fee2e2; color: #b91c1c; }

/* ── Sizes ── */
.size-line { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #333; font-family: var(--mono); margin-bottom: 3px; }
.size-line:last-child { margin-bottom: 0; }
.bed-badge { background: #d1fae5; color: #065f46; font-size: 10px; font-weight: 600; padding: 1px 5px; border-radius: 3px; white-space: nowrap; }

/* ── Materials ── */
.inline-list { list-style: none; padding: 0; }
.inline-list li { font-size: 11px; color: var(--text2); line-height: 1.6; }
.inline-list li::before { content: "·"; margin-right: 5px; color: var(--text3); }

/* ── Colors ── */
.swatches { display: flex; flex-wrap: wrap; gap: 5px; }
.swatch {
  width: 20px; height: 20px; border-radius: 50%;
  border: 1.5px solid rgba(0,0,0,.12);
  cursor: default;
  flex-shrink: 0;
}
.muted { font-size: 11px; color: var(--text3); font-style: italic; }

/* ── Price ── */
.base-price { font-size: 13px; font-weight: 600; color: var(--text); }
.tiers-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
.tiers-table tr { border-top: 1px solid #f0f0f0; }
.tiers-table tr:first-child { border-top: none; }
.tier-name { font-size: 10px; color: var(--text2); padding: 3px 6px 3px 0; line-height: 1.4; }
.tier-price { font-size: 10px; font-weight: 600; color: var(--text); padding: 3px 0; white-space: nowrap; text-align: right; }

/* ── Print ── */
@media print {
  @page { size: A3 landscape; margin: 12mm; }
  body { background: #fff; padding: 0; }
  .topbar { display: none; }
  .page-header { padding: 20px 24px; }
  .cat-section { border: 1px solid #ccc; page-break-inside: avoid; margin-bottom: 16px; box-shadow: none; break-inside: avoid; }
  .section-body.hidden { display: block !important; }
  .collapse-btn { display: none; }
  td, th { font-size: 10px; padding: 5px 8px; }
  .col-slug { width: 140px; }
  .col-name { width: 200px; }
  .col-size { width: 130px; }
  .col-mat { width: 170px; }
  .col-colors { width: 90px; }
  .col-price { width: 140px; }
}
`;

// ── JS ────────────────────────────────────────────────────────────────────────

const JS = `
(function() {
  const search = document.getElementById('search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const noResults = document.getElementById('no-results');
  let activeFilter = 'all';
  let searchTerm = '';

  function applyFilters() {
    const rows = document.querySelectorAll('tr.product-row');
    let visible = 0;

    rows.forEach(row => {
      const name = row.dataset.name || '';
      const slug = row.dataset.slug || '';
      const cat = row.dataset.cat || '';
      const sub = row.dataset.sub || '';

      const matchSearch = !searchTerm || name.includes(searchTerm) || slug.includes(searchTerm);
      const matchFilter = activeFilter === 'all'
        || (activeFilter === 'chairs' && cat === 'chairs')
        || (activeFilter === 'cabinets' && cat === 'cabinets' && sub !== 'spalnya')
        || (activeFilter === 'spalnya' && sub === 'spalnya');

      const show = matchSearch && matchFilter;
      row.classList.toggle('hidden', !show);
      if (show) visible++;
    });

    // hide empty sections
    document.querySelectorAll('.cat-section').forEach(sec => {
      const anyVisible = sec.querySelectorAll('tr.product-row:not(.hidden)').length > 0;
      sec.style.display = anyVisible ? '' : 'none';
    });
    document.querySelectorAll('.sub-section').forEach(sub => {
      const anyVisible = sub.querySelectorAll('tr.product-row:not(.hidden)').length > 0;
      sub.style.display = anyVisible ? '' : 'none';
    });

    noResults.style.display = visible === 0 ? '' : 'none';
  }

  search.addEventListener('input', e => {
    searchTerm = e.target.value.toLowerCase().trim();
    applyFilters();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyFilters();
    });
  });

  document.querySelectorAll('.collapse-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const body = document.getElementById(targetId);
      if (!body) return;
      const isHidden = body.classList.toggle('hidden');
      btn.classList.toggle('collapsed', isHidden);
      btn.setAttribute('aria-expanded', String(!isHidden));
    });
  });

  document.getElementById('btn-print').addEventListener('click', () => window.print());
  document.getElementById('btn-expand').addEventListener('click', () => {
    document.querySelectorAll('.section-body').forEach(b => {
      b.classList.remove('hidden');
    });
    document.querySelectorAll('.collapse-btn').forEach(b => {
      b.classList.remove('collapsed');
      b.setAttribute('aria-expanded', 'true');
    });
  });
})();
`;

// ── Main ──────────────────────────────────────────────────────────────────────

const SUB_LABEL: Record<string, string> = {
  komody:   "Комоды",
  stoly:    "Столы",
  stelazhi: "Стеллажи",
  shkafy:   "Шкафы",
};
const SUB_ORDER = ["komody", "stoly", "stelazhi", "shkafy"];

function main() {
  const all = loadProducts();
  const pub = all.filter((p) => p.published !== false);
  const draft = all.filter((p) => p.published === false);

  const chairs   = pub.filter((p) => p.category === "chairs");
  const spalnyas = pub.filter((p) => p.category === "cabinets" && p.subcategory === "spalnya");
  const cabinets = pub.filter((p) => p.category === "cabinets" && p.subcategory !== "spalnya");

  const cabinetsBySub: Record<string, Product[]> = {};
  for (const sub of SUB_ORDER) cabinetsBySub[sub] = [];
  for (const p of cabinets) {
    const sub = p.subcategory ?? "other";
    if (!cabinetsBySub[sub]) cabinetsBySub[sub] = [];
    cabinetsBySub[sub].push(p);
  }

  const cabinetsSubSections = SUB_ORDER
    .filter((sub) => (cabinetsBySub[sub] ?? []).length > 0)
    .map((sub) => subSection(SUB_LABEL[sub], cabinetsBySub[sub], "cabinets"))
    .join("");

  const date = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });

  const cabinetsSection = cabinets.length === 0 ? "" : `
<section class="cat-section" id="cabinets" data-section="cabinets" style="--accent:#6366f1">
  <div class="section-head">
    <div class="section-title-row">
      <h2>Корпусная мебель</h2>
      <span class="section-count">${cabinets.length}</span>
    </div>
    <button class="collapse-btn" data-target="cabinets-body" aria-expanded="true">▾</button>
  </div>
  <div class="section-body" id="cabinets-body">
    ${cabinetsSubSections}
  </div>
</section>`;

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Каталог Исток-мебель · ${date}</title>
  <style>${CSS}</style>
</head>
<body>

<nav class="topbar">
  <div class="topbar-brand">ИСТОК-МЕБЕЛЬ <span>каталог</span></div>
  <div class="search-wrap">
    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
    <input id="search" type="search" placeholder="Поиск по названию, артикулу…" autocomplete="off">
  </div>
  <div class="filter-row">
    <button class="filter-btn active" data-filter="all">Все (${pub.length})</button>
    <button class="filter-btn" data-filter="chairs">Кресла (${chairs.length})</button>
    <button class="filter-btn" data-filter="cabinets">Корпусная (${cabinets.length})</button>
    <button class="filter-btn" data-filter="spalnya">Спальня (${spalnyas.length})</button>
  </div>
  <div class="topbar-actions">
    <button class="icon-btn" id="btn-expand">
      <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
      Развернуть все
    </button>
    <button class="icon-btn" id="btn-print">
      <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
      Печать
    </button>
  </div>
</nav>

<div class="page-header">
  <div>
    <h1>Каталог продукции</h1>
    <p class="meta">ООО «Элис» · УНП 500320745 · <a href="https://istokmebel.by">istokmebel.by</a> · ${date}</p>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-num">${chairs.length}</div><div class="stat-label">Кресел</div></div>
    <div class="stat"><div class="stat-num">${cabinets.length}</div><div class="stat-label">Корпусная</div></div>
    <div class="stat"><div class="stat-num">${spalnyas.length}</div><div class="stat-label">Спальня</div></div>
  </div>
</div>

<main class="main">

${section("chairs", "Театральные кресла", "#2563eb", chairs)}

${cabinetsSection}

${section("spalnya", "Мебель для спальни · SoFI", "#0d9488", spalnyas, "Массив сосны + МДФ, эмаль")}

${draft.length > 0 ? section("drafts", "Черновики", "#9ca3af", draft) : ""}

<div id="no-results">Ничего не найдено по вашему запросу</div>

</main>

<script>${JS}</script>
</body>
</html>`;

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, "utf8");
  console.log(`✓ HTML-каталог: ${OUT_FILE}`);
  console.log(`  Всего: ${all.length} (опубликовано ${pub.length}, черновиков ${draft.length})`);
  console.log(`  Кресла: ${chairs.length}  Корпусная: ${cabinets.length}  Спальня: ${spalnyas.length}`);
}

main();
