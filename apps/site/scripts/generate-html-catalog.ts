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

interface Product {
  slug: string;
  category: string;
  subcategory?: string;
  brand: string;
  name: string;
  summary?: string;
  sizes?: Size[];
  materials?: string[];
  options?: string[];
  gallery?: MediaItem[];
  hero?: MediaItem;
  priceByn?: number;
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
  if (d.length <= 1 && d.width <= 1 && d.height <= 1) return "—";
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

const SECTION_LABEL: Record<string, string> = {
  chairs: "Театральные кресла",
  cabinets: "Корпусная мебель",
  spalnya: "Мебель для спальни МДФ",
  cribs: "Кроватки ELIS",
};

const SUB_LABEL: Record<string, string> = {
  komody: "Комоды",
  stoly: "Столы",
  stelazhi: "Стеллажи",
  shkafy: "Шкафы",
  spalnya: "Мебель для спальни МДФ",
};

const SUB_ORDER = ["komody", "stoly", "stelazhi", "shkafy"];

// ── Row renderer ──────────────────────────────────────────────────────────────

function productRow(p: Product, idx: number): string {
  const url = productUrl(p);
  const realSizes = (p.sizes ?? []).filter(
    (s) => !(s.totalDimensions.length <= 1 && s.totalDimensions.width <= 1 && s.totalDimensions.height <= 1)
  );
  const hasBed = realSizes.some((s) => s.bedDimensions);

  const sizeCell = realSizes.length === 0
    ? `<span class="empty">уточнить</span>`
    : realSizes.map((s) => {
        const bed = hasBed
          ? (s.bedDimensions ? `<span class="bed">${s.bedDimensions.length}×${s.bedDimensions.width}</span> ` : "")
          : "";
        return `${bed}${formatDim(s.totalDimensions)}`;
      }).join("<br>");

  const materialsList = (p.materials ?? []).length > 0
    ? `<ul>${(p.materials ?? []).map((m) => `<li>${esc(m)}</li>`).join("")}</ul>`
    : `<span class="empty">—</span>`;

  const optionsList = (p.options ?? []).length > 0
    ? `<ul>${(p.options ?? []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>`
    : `<span class="empty">—</span>`;

  const price = p.priceByn
    ? `<strong class="price">от ${p.priceByn} BYN</strong>`
    : `<span class="empty">по запросу</span>`;

  const photoCount = (p.gallery ?? []).length;
  const photoMark = photoCount > 0
    ? `<span class="badge photo">${photoCount} фото</span>`
    : `<span class="badge no-photo">нет фото</span>`;

  const pubBadge = p.published === false
    ? `<span class="badge draft">черновик</span>`
    : `<span class="badge live">опубликован</span>`;

  return `
  <tr class="${idx % 2 === 0 ? "even" : "odd"}">
    <td class="slug-cell">
      <code>${esc(p.slug)}</code><br>
      <a href="https://istokmebel.by${url}" class="url">${esc(url)}</a><br>
      <div class="badges">${pubBadge}${photoMark}</div>
    </td>
    <td class="name-cell">
      <strong>${esc(p.name)}</strong>
      ${p.summary ? `<p class="summary">${esc(p.summary)}</p>` : ""}
      ${p.updatedAt ? `<small class="upd">обновлён: ${esc(p.updatedAt)}</small>` : ""}
    </td>
    <td class="size-cell">${sizeCell}</td>
    <td class="mat-cell">${materialsList}</td>
    <td class="opt-cell">${optionsList}</td>
    <td class="price-cell">${price}</td>
  </tr>`;
}

// ── Section renderer ──────────────────────────────────────────────────────────

function tableHeader(hasBed: boolean): string {
  return `
  <thead>
    <tr>
      <th class="col-slug">Артикул / URL</th>
      <th class="col-name">Название</th>
      <th class="col-size">Габариты, мм (Д×Ш×В)</th>
      <th class="col-mat">Материалы</th>
      <th class="col-opt">Опции</th>
      <th class="col-price">Цена</th>
    </tr>
  </thead>`;
}

function section(title: string, color: string, products: Product[]): string {
  if (products.length === 0) return "";
  const rows = products.map((p, i) => productRow(p, i)).join("");
  return `
<section class="cat-section" style="--cat-color:${color}">
  <h2>${esc(title)} <span class="count">${products.length}</span></h2>
  <div class="table-wrap">
    <table>
      ${tableHeader(false)}
      <tbody>${rows}</tbody>
    </table>
  </div>
</section>`;
}

function subSection(title: string, color: string, products: Product[]): string {
  if (products.length === 0) return "";
  const rows = products.map((p, i) => productRow(p, i)).join("");
  return `
  <div class="subsection">
    <h3>${esc(title)} <span class="count">${products.length}</span></h3>
    <div class="table-wrap">
      <table>
        ${tableHeader(false)}
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>`;
}

// ── CSS ───────────────────────────────────────────────────────────────────────

const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --font: "Helvetica Neue", Arial, sans-serif;
    --mono: "Courier New", monospace;
    --text: #111;
    --muted: #666;
    --border: #ddd;
    --bg-row-even: #fafafa;
    --bg-row-odd: #fff;
    --radius: 4px;
  }
  body { font-family: var(--font); font-size: 13px; color: var(--text); background: #f4f4f4; padding: 32px 24px; }
  .doc-header { background: #111; color: #fff; padding: 32px 36px; border-radius: 8px; margin-bottom: 32px; }
  .doc-header h1 { font-size: 26px; letter-spacing: .05em; margin-bottom: 8px; }
  .doc-header .meta { color: #aaa; font-size: 13px; }
  .doc-header .meta a { color: #aaa; }
  .toc { background: #fff; border: 1px solid var(--border); border-radius: 8px; padding: 20px 28px; margin-bottom: 32px; }
  .toc h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin-bottom: 12px; }
  .toc ul { list-style: none; display: flex; flex-wrap: wrap; gap: 10px 24px; }
  .toc a { color: #0066cc; text-decoration: none; font-weight: 500; }
  .toc a:hover { text-decoration: underline; }
  .cat-section { background: #fff; border: 1px solid var(--border); border-top: 4px solid var(--cat-color); border-radius: 8px; margin-bottom: 28px; overflow: hidden; }
  .cat-section > h2 { font-size: 18px; padding: 20px 24px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
  .count { background: var(--cat-color); color: #fff; font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 999px; }
  .subsection { border-top: 1px solid var(--border); }
  .subsection h3 { font-size: 14px; color: var(--muted); padding: 14px 24px 10px; display: flex; align-items: center; gap: 8px; }
  .subsection h3 .count { background: var(--muted); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  thead tr { background: #f0f0f0; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); padding: 8px 12px; white-space: nowrap; border-bottom: 1px solid var(--border); }
  td { padding: 10px 12px; vertical-align: top; border-bottom: 1px solid #eee; font-size: 12px; line-height: 1.5; }
  tr:last-child td { border-bottom: none; }
  .even td { background: var(--bg-row-even); }
  .odd td { background: var(--bg-row-odd); }
  .col-slug { width: 180px; }
  .col-name { width: 260px; }
  .col-size { width: 170px; }
  .col-mat { width: 220px; }
  .col-opt { width: 180px; }
  .col-price { width: 110px; white-space: nowrap; }
  code { font-family: var(--mono); font-size: 11px; color: #333; background: #f0f0f0; padding: 1px 4px; border-radius: 3px; }
  .url { font-family: var(--mono); font-size: 10px; color: #0066cc; text-decoration: none; word-break: break-all; }
  .url:hover { text-decoration: underline; }
  .badges { margin-top: 5px; display: flex; flex-wrap: wrap; gap: 4px; }
  .badge { font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 999px; }
  .badge.live { background: #dcfce7; color: #166534; }
  .badge.draft { background: #fef3c7; color: #92400e; }
  .badge.photo { background: #dbeafe; color: #1e40af; }
  .badge.no-photo { background: #fee2e2; color: #991b1b; }
  .name-cell strong { font-size: 13px; }
  .summary { color: var(--muted); font-size: 11px; margin-top: 4px; line-height: 1.4; }
  .upd { color: #aaa; font-size: 10px; display: block; margin-top: 4px; }
  ul { padding-left: 14px; }
  li { font-size: 11px; color: var(--muted); line-height: 1.5; }
  .empty { color: #bbb; font-style: italic; font-size: 11px; }
  .price { color: #111; font-size: 13px; }
  .bed { font-family: var(--mono); font-size: 10px; background: #f0fdf4; color: #166534; padding: 1px 4px; border-radius: 3px; }
  .size-cell { font-family: var(--mono); font-size: 11px; color: #444; }
  @media print {
    body { background: #fff; padding: 0; }
    .cat-section { border: 1px solid #ccc; page-break-inside: avoid; margin-bottom: 16px; }
    thead { display: table-header-group; }
  }
`;

// ── Main ──────────────────────────────────────────────────────────────────────

function main() {
  const all = loadProducts();
  const pub = all.filter((p) => p.published !== false);
  const draft = all.filter((p) => p.published === false);

  const chairs = pub.filter((p) => p.category === "chairs");
  const spalnyas = pub.filter((p) => p.category === "cabinets" && p.subcategory === "spalnya");
  const cabinets = pub.filter((p) => p.category === "cabinets" && p.subcategory !== "spalnya");
  const cribs = all.filter((p) => p.category === "cribs"); // включая неопубликованные

  const cabinetsBySub: Record<string, Product[]> = {};
  for (const sub of SUB_ORDER) cabinetsBySub[sub] = [];
  for (const p of cabinets) {
    const sub = p.subcategory ?? "other";
    if (!cabinetsBySub[sub]) cabinetsBySub[sub] = [];
    cabinetsBySub[sub].push(p);
  }

  const cabinetsSection = SUB_ORDER
    .filter((sub) => (cabinetsBySub[sub] ?? []).length > 0)
    .map((sub) => subSection(SUB_LABEL[sub], "#6366f1", cabinetsBySub[sub]))
    .join("");

  const tocItems = [
    `<li><a href="#chairs">Кресла (${chairs.length})</a></li>`,
    `<li><a href="#cabinets">Корпусная мебель (${cabinets.length})</a></li>`,
    `<li><a href="#spalnya">Спальня МДФ (${spalnyas.length})</a></li>`,
    `<li><a href="#cribs">Кроватки ELIS (${cribs.length})</a></li>`,
    `<li><a href="#drafts">Черновики (${draft.length})</a></li>`,
  ].join("\n        ");

  const date = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Каталог Исток-мебель · ${date}</title>
  <style>${CSS}</style>
</head>
<body>

<header class="doc-header">
  <h1>КАТАЛОГ ПРОДУКЦИИ</h1>
  <p class="meta">
    Исток-мебель · ООО «Элис» · УНП 500320745 ·
    <a href="https://istokmebel.by">istokmebel.by</a> ·
    сформирован ${date}
  </p>
</header>

<nav class="toc">
  <h2>Разделы</h2>
  <ul>
        ${tocItems}
  </ul>
</nav>

<section id="chairs" class="cat-section" style="--cat-color:#0066cc">
  <h2>Театральные кресла <span class="count">${chairs.length}</span></h2>
  <div class="table-wrap">
    <table>
      ${tableHeader(false)}
      <tbody>${chairs.map((p, i) => productRow(p, i)).join("")}</tbody>
    </table>
  </div>
</section>

<section id="cabinets" class="cat-section" style="--cat-color:#6366f1">
  <h2>Корпусная мебель <span class="count">${cabinets.length}</span></h2>
  ${cabinetsSection}
</section>

<section id="spalnya" class="cat-section" style="--cat-color:#0d9488">
  <h2>Мебель для спальни МДФ <span class="count">${spalnyas.length}</span></h2>
  <div class="table-wrap">
    <table>
      ${tableHeader(false)}
      <tbody>${spalnyas.map((p, i) => productRow(p, i)).join("")}</tbody>
    </table>
  </div>
</section>

<section id="cribs" class="cat-section" style="--cat-color:#e67e22">
  <h2>Кроватки ELIS <span class="count">${cribs.length}</span></h2>
  <p style="padding:12px 24px;color:#999;font-size:12px;border-bottom:1px solid #eee">
    Серия снята с производства. На сайте не публикуются.
  </p>
  <div class="table-wrap">
    <table>
      ${tableHeader(false)}
      <tbody>${cribs.map((p, i) => productRow(p, i)).join("")}</tbody>
    </table>
  </div>
</section>

${draft.length > 0 ? `
<section id="drafts" class="cat-section" style="--cat-color:#aaa">
  <h2>Черновики (не опубликованы) <span class="count">${draft.length}</span></h2>
  <div class="table-wrap">
    <table>
      ${tableHeader(false)}
      <tbody>${draft.map((p, i) => productRow(p, i)).join("")}</tbody>
    </table>
  </div>
</section>` : ""}

</body>
</html>`;

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, "utf8");
  console.log(`✓ HTML-каталог: ${OUT_FILE}`);
  console.log(`  Всего: ${all.length} (опубликовано ${pub.length}, черновиков ${draft.length})`);
  console.log(`  Кресла: ${chairs.length}  Корпусная: ${cabinets.length}  Спальня: ${spalnyas.length}  Кроватки: ${cribs.length}`);
}

main();
