/**
 * Конвертирует HTML-каталог в PDF через Chrome headless.
 * Требует: сначала сгенерировать HTML (`bun scripts/generate-html-catalog.ts`).
 * Запуск: cd apps/site && bun scripts/generate-pdf-catalog.ts
 * Результат: scripts/output/Каталог_Исток-мебель.pdf
 */
import * as path from "node:path";
import * as fs from "node:fs";

const OUTPUT_DIR = path.resolve(process.cwd(), "scripts", "output");
const HTML = path.join(OUTPUT_DIR, "Каталог_Исток-мебель.html");
const PDF  = path.join(OUTPUT_DIR, "Каталог_Исток-мебель.pdf");

const CHROME_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
];

function findChrome(): string {
  for (const p of CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Chrome/Chromium not found. Install Chrome or set CHROME_PATH env.");
}

if (!fs.existsSync(HTML)) {
  console.error(`HTML не найден: ${HTML}`);
  console.error("Сначала запустите: bun scripts/generate-html-catalog.ts");
  process.exit(1);
}

const chrome = process.env.CHROME_PATH ?? findChrome();

// A3 landscape: 420mm × 297mm = 16.535" × 11.693"
const proc = Bun.spawn([
  chrome,
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--disable-software-rasterizer",
  `--print-to-pdf=${PDF}`,
  "--no-pdf-header-footer",
  "--print-background",
  "--paper-width=16.535",
  "--paper-height=11.693",
  "--virtual-time-budget=5000",
  `file://${HTML}`,
], {
  stderr: "pipe",
  stdout: "pipe",
});

const exitCode = await proc.exited;

if (exitCode !== 0) {
  const errText = await new Response(proc.stderr).text();
  console.error("Chrome завершился с ошибкой:", errText);
  process.exit(1);
}

const stat = fs.statSync(PDF);
console.log(`✓ PDF: ${PDF}`);
console.log(`  Размер: ${(stat.size / 1024).toFixed(0)} KB`);
