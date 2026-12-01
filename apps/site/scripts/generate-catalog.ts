/**
 * Генерирует Word-документ (.docx) с полным каталогом продукции.
 * Запуск: cd apps/site && bun scripts/generate-catalog.ts
 * Результат: scripts/output/Каталог_Исток-мебель.docx
 */
import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  ShadingType,
  TableRow,
  TableCell,
  Table,
  WidthType,
  VerticalAlign,
  PageBreak,
  ImageRun,
  PageOrientation,
  convertMillimetersToTwip,
} from "docx";

const CONTENT  = path.resolve(process.cwd(), "..", "..", "content");
const PUBLIC   = path.resolve(process.cwd(), "public");
const OUTPUT_DIR = path.resolve(process.cwd(), "scripts", "output");
const THUMB_PX = 70; // thumbnail size in pixels

// ── Types ─────────────────────────────────────────────────────────────────────

interface Dim { length: number; width: number; height: number }
interface BedDim { length: number; width: number }
interface Size { slug: string; totalDimensions: Dim; bedDimensions?: BedDim }
interface ColorItem { name: string; hex: string }
interface PricingTier { slug: string; label: string; priceByn: number; description?: string }

interface Product {
  slug: string;
  name: string;
  summary?: string;
  category: string;
  subcategory?: string;
  brand: string;
  sizes?: Size[];
  materials?: string[];
  colors?: ColorItem[];
  options?: string[];
  priceByn?: number;
  pricingTiers?: PricingTier[];
  hero?: { src: string; alt?: string };
  gallery?: { src: string }[];
  published?: boolean;
  updatedAt?: string;
}

// ── Loader ────────────────────────────────────────────────────────────────────

function loadProducts(): Product[] {
  const out: Product[] = [];
  function walk(dir: string) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith(".mdx")) {
        const { data } = matter(fs.readFileSync(full, "utf8"));
        if (data.published !== false) out.push(data as Product);
      }
    }
  }
  walk(path.join(CONTENT, "products"));
  return out;
}

// ── Image helpers ─────────────────────────────────────────────────────────────

function resolveImage(src: string): string | null {
  if (!src) return null;
  const rel = src.startsWith("/") ? src.slice(1) : src;
  const abs = path.join(PUBLIC, rel);
  return fs.existsSync(abs) ? abs : null;
}

function imageType(filePath: string): "jpg" | "png" | "gif" {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "png";
  if (ext === ".gif") return "gif";
  return "jpg";
}

function thumbCell(product: Product): TableCell {
  const src = product.hero?.src ?? (product.gallery?.[0]?.src ?? "");
  const imgPath = resolveImage(src);

  const children: Paragraph[] = [];
  if (imgPath) {
    try {
      children.push(new Paragraph({
        children: [new ImageRun({
          data: fs.readFileSync(imgPath),
          transformation: { width: THUMB_PX, height: THUMB_PX },
          type: imageType(imgPath),
        })],
        spacing: { before: 0, after: 0 },
      }));
    } catch {
      children.push(empty());
    }
  } else {
    children.push(empty());
  }

  return new TableCell({
    width: { size: 8, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.CENTER,
    borders: cellBorders(),
    children,
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDim(d: Dim): string {
  if (!d || (d.length <= 1 && d.width <= 1 && d.height <= 1)) return "уточнить";
  return `${d.length} × ${d.width} × ${d.height}`;
}

function empty(): Paragraph {
  return new Paragraph({ children: [new TextRun({ text: "" })] });
}

function sp(before = 0, after = 40): { before: number; after: number } {
  return { before, after };
}

// No borders on cells — shading provides separation
function cellBorders() {
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  return { top: none, bottom: none, left: none, right: none };
}

function txt(text: string, opts: {
  bold?: boolean; size?: number; color?: string; font?: string; italics?: boolean
} = {}): TextRun {
  return new TextRun({
    text,
    bold: opts.bold,
    size: opts.size ?? 18,
    color: opts.color ?? "111111",
    font: opts.font,
    italics: opts.italics,
  });
}

// ── Cell builders ─────────────────────────────────────────────────────────────

function idCell(p: Product, href: string, shading: string): TableCell {
  return new TableCell({
    width: { size: 10, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children: [
      new Paragraph({
        children: [txt(p.slug, { font: "Courier New", size: 16, color: "444444" })],
        spacing: sp(0, 40),
      }),
      new Paragraph({
        children: [txt(`istokmebel.by${href}`, { font: "Courier New", size: 14, color: "0066CC" })],
        spacing: sp(0, 0),
      }),
    ],
  });
}

function nameCell(p: Product, shading: string): TableCell {
  const children: Paragraph[] = [
    new Paragraph({
      children: [txt(p.name, { bold: true, size: 20 })],
      spacing: sp(0, 40),
    }),
  ];
  if (p.summary) {
    children.push(new Paragraph({
      children: [txt(p.summary, { size: 16, color: "666666", italics: true })],
      spacing: sp(0, 0),
    }));
  }
  return new TableCell({
    width: { size: 22, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children,
  });
}

function sizeCell(p: Product, shading: string): TableCell {
  const realSizes = (p.sizes ?? []).filter(
    (s) => s.totalDimensions && !(s.totalDimensions.length <= 1 && s.totalDimensions.width <= 1 && s.totalDimensions.height <= 1)
  );

  const children: Paragraph[] = realSizes.length === 0
    ? [new Paragraph({ children: [txt("уточнить", { color: "AAAAAA", italics: true })], spacing: sp() })]
    : realSizes.map((s, i) => {
        const runs: TextRun[] = [];
        if (s.bedDimensions) {
          runs.push(txt(`${s.bedDimensions.width}×${s.bedDimensions.length} → `, { bold: true, size: 16, color: "1a7f4e" }));
        }
        runs.push(txt(formatDim(s.totalDimensions), { font: "Courier New", size: 16 }));
        return new Paragraph({ children: runs, spacing: sp(0, i < realSizes.length - 1 ? 40 : 0) });
      });

  return new TableCell({
    width: { size: 14, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children,
  });
}

function matCell(p: Product, shading: string): TableCell {
  const items = p.materials ?? [];
  const children: Paragraph[] = items.length === 0
    ? [empty()]
    : items.map((m, i) => new Paragraph({
        children: [
          txt("· ", { color: "AAAAAA", size: 16 }),
          txt(m, { size: 16, color: "333333" }),
        ],
        spacing: sp(0, i < items.length - 1 ? 20 : 0),
      }));

  return new TableCell({
    width: { size: 22, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children,
  });
}

function colorCell(p: Product, shading: string): TableCell {
  const colors = p.colors ?? [];
  const children: Paragraph[] = colors.length === 0
    ? [empty()]
    : colors.map((c, i) => {
        const hex = c.hex.replace("#", "");
        return new Paragraph({
          children: [
            txt("■ ", { color: hex, size: 18 }),
            txt(c.name, { size: 15, color: "444444" }),
          ],
          spacing: sp(0, i < colors.length - 1 ? 20 : 0),
        });
      });

  return new TableCell({
    width: { size: 12, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children,
  });
}

function priceCell(p: Product, shading: string): TableCell {
  const tiers = p.pricingTiers ?? [];
  const children: Paragraph[] = [];

  if (p.priceByn) {
    children.push(new Paragraph({
      children: [txt(`от ${p.priceByn.toLocaleString("ru-RU")} BYN`, { bold: true, size: 20 })],
      spacing: sp(0, tiers.length > 0 ? 80 : 0),
    }));
  }

  if (tiers.length > 0) {
    tiers.forEach((t, i) => {
      children.push(new Paragraph({
        children: [
          txt(t.label, { size: 15, color: "777777" }),
          txt(`  ${t.priceByn.toLocaleString("ru-RU")} BYN`, { size: 15, bold: true, color: "222222" }),
        ],
        spacing: sp(0, i < tiers.length - 1 ? 20 : 0),
      }));
    });
  }

  if (children.length === 0) {
    children.push(new Paragraph({
      children: [txt("по запросу", { color: "AAAAAA", italics: true })],
    }));
  }

  return new TableCell({
    width: { size: 12, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.TOP,
    shading: { type: ShadingType.SOLID, color: shading },
    borders: cellBorders(),
    children,
  });
}

// ── Table builders ────────────────────────────────────────────────────────────

function tableHeaderRow(): TableRow {
  const hdrShading = { type: ShadingType.SOLID, color: "111111" };
  const cell = (text: string, pct: number) =>
    new TableCell({
      width: { size: pct, type: WidthType.PERCENTAGE },
      shading: hdrShading,
      borders: cellBorders(),
      children: [new Paragraph({
        children: [txt(text.toUpperCase(), { bold: true, size: 16, color: "FFFFFF" })],
        spacing: sp(60, 60),
      })],
    });

  return new TableRow({
    tableHeader: true,
    children: [
      cell("Фото", 8),
      cell("Артикул", 10),
      cell("Название", 22),
      cell("Габариты, мм (Ш×Г×В)", 14),
      cell("Материалы", 22),
      cell("Цвета", 12),
      cell("Цена, BYN", 12),
    ],
  });
}

function subHeaderRow(title: string): TableRow {
  return new TableRow({
    children: [new TableCell({
      columnSpan: 7,
      shading: { type: ShadingType.SOLID, color: "EEEEEE" },
      borders: cellBorders(),
      children: [new Paragraph({
        children: [txt(title, { bold: true, size: 18, color: "333333" })],
        spacing: sp(80, 80),
      })],
    })],
  });
}

function productRow(p: Product, href: string, rowIndex: number): TableRow {
  const shading = rowIndex % 2 === 0 ? "FFFFFF" : "F7F7F7";
  return new TableRow({
    children: [
      thumbCell(p),
      idCell(p, href, shading),
      nameCell(p, shading),
      sizeCell(p, shading),
      matCell(p, shading),
      colorCell(p, shading),
      priceCell(p, shading),
    ],
  });
}

function productTable(rows: TableRow[]): Table {
  const borderNone = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const borderLight = { style: BorderStyle.SINGLE, size: 2, color: "E0E0E0" };
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    borders: {
      top: borderLight,
      bottom: borderLight,
      left: borderLight,
      right: borderLight,
      insideH: borderNone,
      insideV: borderNone,
    },
    rows,
  });
}

function productUrl(p: Product): string {
  if (p.category === "chairs") return `/kresla/${p.slug}/`;
  const sub = p.subcategory;
  if (sub === "komody")  return `/komody/${p.slug}/`;
  if (sub === "stoly")   return `/stoly/${p.slug}/`;
  if (sub === "stelazhi") return `/stelazhi/${p.slug}/`;
  if (sub === "shkafy")  return `/shkafy/${p.slug}/`;
  if (sub === "spalnya") return `/spalnya/${p.slug}/`;
  return `/${p.slug}/`;
}

// ── Section paragraphs ────────────────────────────────────────────────────────

function sectionHeading(text: string, sub?: string): Paragraph[] {
  const items: Paragraph[] = [
    new Paragraph({
      text,
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 480, after: sub ? 60 : 200 },
    }),
  ];
  if (sub) {
    items.push(new Paragraph({
      children: [txt(sub, { size: 18, color: "888888", italics: true })],
      spacing: { before: 0, after: 200 },
    }));
  }
  return items;
}

function subHeading(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
  });
}

function gap(): Paragraph {
  return new Paragraph({ children: [new TextRun({ text: "" })], spacing: { before: 160, after: 0 } });
}

// ── Main ──────────────────────────────────────────────────────────────────────

const SUB_ORDER = ["komody", "stoly", "stelazhi", "shkafy"];
const SUB_LABEL: Record<string, string> = {
  komody:   "Комоды",
  stoly:    "Столы",
  stelazhi: "Стеллажи",
  shkafy:   "Шкафы",
};

async function main() {
  const all = loadProducts();
  const chairs   = all.filter((p) => p.category === "chairs");
  const spalnyas = all.filter((p) => p.category === "cabinets" && p.subcategory === "spalnya");
  const cabinets = all.filter((p) => p.category === "cabinets" && p.subcategory !== "spalnya");

  const cabinetsBySub: Record<string, Product[]> = {};
  for (const sub of SUB_ORDER) cabinetsBySub[sub] = [];
  for (const p of cabinets) {
    const sub = p.subcategory ?? "other";
    if (!cabinetsBySub[sub]) cabinetsBySub[sub] = [];
    cabinetsBySub[sub].push(p);
  }

  const date = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });

  // ── Cover ──────────────────────────────────────────────────────────────────
  const cover: (Paragraph | Table)[] = [
    new Paragraph({
      children: [txt("КАТАЛОГ ПРОДУКЦИИ", { bold: true, size: 72, color: "0F0F0F" })],
      alignment: AlignmentType.LEFT,
      spacing: { before: 1200, after: 200 },
    }),
    new Paragraph({
      children: [txt("Исток-мебель · ООО «Элис» · УНП 500320745", { size: 22, color: "666666" })],
      spacing: { before: 0, after: 80 },
    }),
    new Paragraph({
      children: [txt(`istokmebel.by · ${date}`, { size: 20, color: "AAAAAA", font: "Courier New" })],
      spacing: { before: 0, after: 480 },
    }),
    // Stats as a simple table
    new Table({
      width: { size: 60, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        insideH: { style: BorderStyle.NONE }, insideV: { style: BorderStyle.NONE },
      },
      rows: [
        new TableRow({ children: [
          new TableCell({ width: { size: 33, type: WidthType.PERCENTAGE }, borders: cellBorders(),
            shading: { type: ShadingType.SOLID, color: "F5F5F5" },
            children: [
              new Paragraph({ children: [txt(String(chairs.length), { bold: true, size: 72, color: "0F0F0F" })], alignment: AlignmentType.CENTER, spacing: sp(80,20) }),
              new Paragraph({ children: [txt("КРЕСЕЛ", { size: 16, color: "999999" })], alignment: AlignmentType.CENTER, spacing: sp(0,80) }),
            ] }),
          new TableCell({ width: { size: 33, type: WidthType.PERCENTAGE }, borders: cellBorders(),
            shading: { type: ShadingType.SOLID, color: "F5F5F5" },
            children: [
              new Paragraph({ children: [txt(String(cabinets.length), { bold: true, size: 72, color: "0F0F0F" })], alignment: AlignmentType.CENTER, spacing: sp(80,20) }),
              new Paragraph({ children: [txt("КОРПУСНАЯ", { size: 16, color: "999999" })], alignment: AlignmentType.CENTER, spacing: sp(0,80) }),
            ] }),
          new TableCell({ width: { size: 34, type: WidthType.PERCENTAGE }, borders: cellBorders(),
            shading: { type: ShadingType.SOLID, color: "F5F5F5" },
            children: [
              new Paragraph({ children: [txt(String(spalnyas.length), { bold: true, size: 72, color: "0F0F0F" })], alignment: AlignmentType.CENTER, spacing: sp(80,20) }),
              new Paragraph({ children: [txt("СПАЛЬНЯ", { size: 16, color: "999999" })], alignment: AlignmentType.CENTER, spacing: sp(0,80) }),
            ] }),
        ]}),
      ],
    }),
    new Paragraph({ children: [new PageBreak()], spacing: { before: 0, after: 0 } }),
  ];

  // ── Chairs ────────────────────────────────────────────────────────────────
  let rowIdx = 0;
  const chairRows: TableRow[] = [tableHeaderRow()];
  for (const p of chairs) chairRows.push(productRow(p, productUrl(p), rowIdx++));

  // ── Cabinets ──────────────────────────────────────────────────────────────
  rowIdx = 0;
  const cabinetRows: TableRow[] = [tableHeaderRow()];
  for (const sub of SUB_ORDER) {
    const group = cabinetsBySub[sub] ?? [];
    if (group.length === 0) continue;
    cabinetRows.push(subHeaderRow(SUB_LABEL[sub]));
    rowIdx = 0;
    for (const p of group) cabinetRows.push(productRow(p, productUrl(p), rowIdx++));
  }

  // ── Spalnya ───────────────────────────────────────────────────────────────
  rowIdx = 0;
  const spalnyaRows: TableRow[] = [tableHeaderRow()];
  for (const p of spalnyas) spalnyaRows.push(productRow(p, productUrl(p), rowIdx++));

  // ── Assemble doc ──────────────────────────────────────────────────────────
  const docChildren: (Paragraph | Table)[] = [
    ...cover,
    ...sectionHeading(`Театральные кресла`, `${chairs.length} модели · поставки по госзаказу с 2001 года`),
    productTable(chairRows),
    gap(),
    new Paragraph({ children: [new PageBreak()], spacing: { before: 0, after: 0 } }),
    ...sectionHeading("Корпусная мебель", `${cabinets.length} позиций · ЛДСП 18 мм · серия Техно`),
    productTable(cabinetRows),
    gap(),
    new Paragraph({ children: [new PageBreak()], spacing: { before: 0, after: 0 } }),
    ...sectionHeading("Мебель для спальни · SoFI", `${spalnyas.length} позиций · массив сосны + МДФ · белая эмаль и RAL`),
    productTable(spalnyaRows),
    gap(),
  ];

  const doc = new Document({
    creator: "Исток-мебель",
    title: "Каталог продукции Исток-мебель",
    description: `Полный каталог: кресла, корпусная мебель, мебель для спальни SoFI. ${date}.`,
    styles: {
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          run: { size: 32, bold: true, color: "0F0F0F" },
          paragraph: { spacing: { before: 480, after: 160 } },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          run: { size: 24, bold: true, color: "333333" },
          paragraph: { spacing: { before: 320, after: 120 } },
        },
      ],
    },
    sections: [{
      properties: {
        page: {
          size: {
            width: convertMillimetersToTwip(297),
            height: convertMillimetersToTwip(210),
            orientation: PageOrientation.LANDSCAPE,
          },
          margin: {
            top: convertMillimetersToTwip(15),
            right: convertMillimetersToTwip(15),
            bottom: convertMillimetersToTwip(15),
            left: convertMillimetersToTwip(15),
          },
        },
      },
      children: docChildren,
    }],
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const outPath = path.join(OUTPUT_DIR, "Каталог_Исток-мебель.docx");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);

  console.log(`✓ DOCX: ${outPath}`);
  console.log(`  Кресла: ${chairs.length}  Корпусная: ${cabinets.length}  Спальня: ${spalnyas.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
