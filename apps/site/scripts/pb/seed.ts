/**
 * Одноразовый импорт MDX-контента → PocketBase (ADR-010, Phase 2).
 * Удаляет старые записи и заливает заново из content/ + загружает фото из public/.
 *
 * Запуск (PB на :8090, коллекции созданы setup.ts):
 *   PB_ADMIN_EMAIL=admin@istok.local PB_ADMIN_PASS=... bun scripts/pb/seed.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";
import PocketBase from "pocketbase";
import { Product } from "../../src/entities/product/schema";
import { Project } from "../../src/entities/project/schema";

const URL = process.env.PB_URL ?? "http://127.0.0.1:8090";
const EMAIL = process.env.PB_ADMIN_EMAIL ?? "admin@istok.local";
const PASS = process.env.PB_ADMIN_PASS ?? "";
const CONTENT = path.resolve(process.cwd(), "..", "..", "content");
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const pb = new PocketBase(URL);
pb.autoCancellation(false);

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else if (e.isFile() && e.name.endsWith(".mdx")) out.push(full);
  }
  return out;
}

async function clearCollection(name: string): Promise<number> {
  const all = await pb.collection(name).getFullList({ fields: "id" });
  for (const r of all) await pb.collection(name).delete(r.id);
  return all.length;
}

function getMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".avif") return "image/avif";
  return "image/jpeg";
}

// Загружает файлы из public/ в PB-поле (photos для products, photo для projects).
// Возвращает число успешно загруженных файлов.
async function uploadToField(
  collection: string,
  recordId: string,
  fieldName: string,
  srcs: string[],
): Promise<number> {
  const unique = [...new Set(srcs)];
  const formData = new FormData();
  let count = 0;
  for (const src of unique) {
    const filePath = path.join(PUBLIC_DIR, src);
    if (!fs.existsSync(filePath)) {
      console.warn(`    ⚠ не найден: ${src}`);
      continue;
    }
    const buffer = fs.readFileSync(filePath);
    formData.append(fieldName, new Blob([buffer], { type: getMime(filePath) }), path.basename(filePath));
    count++;
  }
  if (count > 0) {
    await pb.collection(collection).update(recordId, formData);
  }
  return count;
}

async function main() {
  if (!PASS) throw new Error("PB_ADMIN_PASS не задан");
  await pb.collection("_superusers").authWithPassword(EMAIL, PASS);
  console.log("✓ авторизован");

  // ── products ──────────────────────────────────────────────────────────────
  console.log(`× products: удалено ${await clearCollection("products")}`);
  let okP = 0;
  for (const file of walk(path.join(CONTENT, "products"))) {
    const { data } = matter(fs.readFileSync(file, "utf8"));
    const parsed = Product.safeParse(data);
    if (!parsed.success) {
      console.error(`  ✗ ${path.relative(CONTENT, file)}: ${parsed.error.issues[0]?.message}`);
      continue;
    }
    const record = await pb.collection("products").create(parsed.data);
    // Собираем все уникальные src: gallery + hero (hero обычно дублируется в gallery,
    // но добавляем на случай если нет)
    const srcs = parsed.data.gallery.map((g) => g.src);
    if (!srcs.includes(parsed.data.hero.src)) srcs.unshift(parsed.data.hero.src);
    const photoCount = await uploadToField("products", record.id, "photos", srcs);
    console.log(`  + ${parsed.data.slug} (${photoCount} фото)`);
    okP++;
  }
  console.log(`✓ products: залито ${okP}`);

  // ── projects ──────────────────────────────────────────────────────────────
  console.log(`× projects: удалено ${await clearCollection("projects")}`);
  let okPr = 0;
  for (const file of walk(path.join(CONTENT, "projects"))) {
    const { data } = matter(fs.readFileSync(file, "utf8"));
    const parsed = Project.safeParse(data);
    if (!parsed.success) {
      console.error(`  ✗ ${path.relative(CONTENT, file)}: ${parsed.error.issues[0]?.message}`);
      continue;
    }
    const record = await pb.collection("projects").create(parsed.data);
    const photoCount = await uploadToField("projects", record.id, "photo", [parsed.data.hero.src]);
    console.log(`  + ${parsed.data.slug} (${photoCount} фото)`);
    okPr++;
  }
  console.log(`✓ projects: залито ${okPr}`);
  console.log("done");
}

main().catch((e) => {
  console.error("✗", e?.message ?? e);
  process.exit(1);
});
