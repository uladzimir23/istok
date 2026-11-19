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
} from "docx";

const CONTENT = path.resolve(process.cwd(), "..", "..", "content");
const OUTPUT_DIR = path.resolve(process.cwd(), "scripts", "output");

interface Product {
  slug: string;
  name: string;
  summary: string;
  category: string;
  brand: string;
  published: boolean;
}

function loadProducts(): Product[] {
  const products: Product[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".mdx")) {
        const { data } = matter(fs.readFileSync(full, "utf8"));
        if (data.published !== false) products.push(data as Product);
      }
    }
  }
  walk(path.join(CONTENT, "products"));
  return products.sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

function getHeroPath(slug: string, products: Product[]): string {
  const p = products.find((x) => x.slug === slug);
  return p ? (p as any).hero?.src ?? "" : "";
}

function subLabel(heroSrc: string): string {
  const m = heroSrc.match(/\/images\/(komody|stoly|stelazhi|shkafy|spalnya)\//);
  const map: Record<string, string> = {
    komody: "Комоды",
    stoly: "Столы",
    stelazhi: "Стеллажи",
    shkafy: "Шкафы",
    spalnya: "Мебель для спальни",
  };
  return m ? map[m[1]] : "Корпусная мебель";
}

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 160 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "111111" },
    },
  });
}

function subHeading(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
  });
}

function productRow(p: Product, href: string): Table {
  const heroSrc = (p as any).hero?.src ?? "";
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 20, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.SOLID, color: "F5F5F5" },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: p.slug,
                    font: "Courier New",
                    size: 18,
                    color: "666666",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 55, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: p.name, bold: true, size: 22 }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: p.summary,
                    size: 18,
                    color: "555555",
                    italics: true,
                  }),
                ],
                spacing: { before: 60 },
              }),
            ],
          }),
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `istokmebel.by${href}`,
                    font: "Courier New",
                    size: 16,
                    color: "0066CC",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function spacer(): Paragraph {
  return new Paragraph({ text: "", spacing: { before: 80, after: 80 } });
}

async function main() {
  const products = loadProducts();

  const chairs = products.filter((p) => p.category === "chairs");
  const cabinets = products.filter((p) => p.category === "cabinets");
  const cribs = products.filter((p) => p.category === "cribs");

  const cabinetsByGroup: Record<string, Product[]> = {};
  for (const p of cabinets) {
    const src = (p as any).hero?.src ?? "";
    const group = subLabel(src);
    if (!cabinetsByGroup[group]) cabinetsByGroup[group] = [];
    cabinetsByGroup[group].push(p);
  }

  const docChildren: (Paragraph | Table)[] = [
    new Paragraph({
      text: "КАТАЛОГ ПРОДУКЦИИ",
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Исток-мебель · ООО «Элис» · УНП 500320745",
          size: 20,
          color: "666666",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Дата: ${new Date().toLocaleDateString("ru-RU")} · istokmebel.by`,
          size: 18,
          color: "888888",
          font: "Courier New",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
    }),

    sectionHeading(`ТЕАТРАЛЬНЫЕ КРЕСЛА (${chairs.length} моделей)`),
    new Paragraph({
      children: [
        new TextRun({
          text: "Кресла для театров, домов культуры, концертных залов и ВУЗов. Поставки по госзаказу с 2001 года.",
          size: 20,
          color: "555555",
        }),
      ],
      spacing: { after: 240 },
    }),
    ...chairs.flatMap((p) => [
      productRow(p, `/kresla/${p.slug}/`),
      spacer(),
    ]),

    sectionHeading("КОРПУСНАЯ МЕБЕЛЬ"),
    new Paragraph({
      children: [
        new TextRun({
          text: "Берёза и ЛДСП 18мм · под индивидуальные размеры.",
          size: 20,
          color: "555555",
        }),
      ],
      spacing: { after: 240 },
    }),
    ...Object.entries(cabinetsByGroup)
      .filter(([g]) => g !== "Мебель для спальни")
      .flatMap(([group, items]) => [
        subHeading(`${group} (${items.length})`),
        ...items.flatMap((p) => {
          const sub = group.toLowerCase().replace(/\s+/g, "-").replace(/ё/g, "e");
          const subSlug = {
            "Комоды": "komody",
            "Столы": "stoly",
            "Стеллажи": "stelazhi",
            "Шкафы": "shkafy",
          }[group] ?? "korpusnaya";
          return [productRow(p, `/${subSlug}/${p.slug}/`), spacer()];
        }),
      ]),

    sectionHeading("МЕБЕЛЬ ДЛЯ СПАЛЬНИ"),
    new Paragraph({
      children: [
        new TextRun({
          text: "МДФ с панельными фасадами · под индивидуальные размеры.",
          size: 20,
          color: "555555",
        }),
      ],
      spacing: { after: 240 },
    }),
    ...(cabinetsByGroup["Мебель для спальни"] ?? []).flatMap((p) => [
      productRow(p, `/spalnya/${p.slug}/`),
      spacer(),
    ]),

    sectionHeading(`ДЕТСКИЕ КРОВАТКИ ELIS (${cribs.length} моделей)`),
    new Paragraph({
      children: [
        new TextRun({
          text: "ELIS Kids Beds · из натуральной берёзы.",
          size: 20,
          color: "555555",
        }),
      ],
      spacing: { after: 240 },
    }),
    ...cribs.flatMap((p) => [
      productRow(p, `/krovatki/${p.slug}/`),
      spacer(),
    ]),
  ];

  const doc = new Document({
    creator: "Исток-мебель",
    title: "Каталог продукции Исток-мебель",
    description: "Полный каталог: кресла, корпусная мебель, мебель для спальни, кроватки ELIS.",
    sections: [{ children: docChildren }],
  });

  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const outPath = path.join(OUTPUT_DIR, "Каталог_Исток-мебель.docx");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log(`✓ Документ создан: ${outPath}`);
  console.log(`  Товаров: ${products.length} (кресла ${chairs.length}, корпусная ${cabinets.length}, кроватки ${cribs.length})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
