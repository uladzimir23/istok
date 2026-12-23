/**
 * Импортирует текущий .pb/-снапшот в локальный PocketBase.
 * Используется для синхронизации dev-базы с prod-состоянием без обращения к проду.
 *
 * Запуск (PB на :8090):
 *   PB_ADMIN_EMAIL=... PB_ADMIN_PASS=... bun scripts/pb/seed-from-snapshot.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";
import PocketBase from "pocketbase";

const URL   = process.env.PB_URL        ?? "http://127.0.0.1:8090";
const EMAIL = process.env.PB_ADMIN_EMAIL ?? (() => { throw new Error("PB_ADMIN_EMAIL обязателен"); })();
const PASS  = process.env.PB_ADMIN_PASS  ?? (() => { throw new Error("PB_ADMIN_PASS обязателен"); })();

const SNAPSHOT = path.resolve(process.cwd(), ".pb");
const PUBLIC   = path.resolve(process.cwd(), "public");

const pb = new PocketBase(URL);
pb.autoCancellation(false);

function getMime(file: string) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".avif") return "image/avif";
  return "image/jpeg";
}

async function clearCollection(name: string): Promise<number> {
  const all = await pb.collection(name).getFullList({ fields: "id" });
  for (const r of all) await pb.collection(name).delete(r.id);
  return all.length;
}

async function main() {
  await pb.collection("_superusers").authWithPassword(EMAIL, PASS);
  console.log("✓ авторизован");

  // ── products ──────────────────────────────────────────────────────────────
  const productsFile = path.join(SNAPSHOT, "products.json");
  if (!fs.existsSync(productsFile)) {
    console.warn("⚠ .pb/products.json не найден — пропускаем products");
  } else {
    const products = JSON.parse(fs.readFileSync(productsFile, "utf8")) as Array<Record<string, unknown>>;
    console.log(`× products: удалено ${await clearCollection("products")}`);
    let ok = 0;
    for (const p of products) {
      const prod = p as { hero: { src: string }; gallery: Array<{ src: string }>; slug: string; [k: string]: unknown };
      // hero + gallery — JSON-поля, создаём вместе с остальными данными
      const record = await pb.collection("products").create(prod);

      // Собираем уникальные пути к файлам из hero + gallery
      const srcs = [prod.hero.src, ...prod.gallery.map((g) => g.src)];
      const unique = [...new Set(srcs)];
      const form = new FormData();
      let photoCount = 0;
      for (const src of unique) {
        const local = path.join(PUBLIC, src);
        if (!fs.existsSync(local)) continue;
        const buf = fs.readFileSync(local);
        form.append("photos", new Blob([buf], { type: getMime(local) }), path.basename(local));
        photoCount++;
      }
      if (photoCount > 0) await pb.collection("products").update(record.id, form);
      console.log(`  + ${prod.slug} (${photoCount} фото)`);
      ok++;
    }
    console.log(`✓ products: залито ${ok}`);
  }

  // ── projects ──────────────────────────────────────────────────────────────
  const projectsFile = path.join(SNAPSHOT, "projects.json");
  if (!fs.existsSync(projectsFile)) {
    console.warn("⚠ .pb/projects.json не найден — пропускаем projects");
  } else {
    const projects = JSON.parse(fs.readFileSync(projectsFile, "utf8")) as Array<Record<string, unknown>>;
    console.log(`× projects: удалено ${await clearCollection("projects")}`);
    let ok = 0;
    for (const p of projects) {
      const proj = p as { hero: { src: string }; slug: string; [k: string]: unknown };
      // hero — JSON-поле, создаём вместе с остальными данными
      const record = await pb.collection("projects").create(proj);

      const local = path.join(PUBLIC, proj.hero.src);
      if (fs.existsSync(local)) {
        const form = new FormData();
        const buf = fs.readFileSync(local);
        form.append("photo", new Blob([buf], { type: getMime(local) }), path.basename(local));
        await pb.collection("projects").update(record.id, form);
        console.log(`  + ${proj.slug} (1 фото)`);
      } else {
        console.log(`  + ${proj.slug} (нет фото)`);
      }
      ok++;
    }
    console.log(`✓ projects: залито ${ok}`);
  }

  console.log("done");
}

main().catch((e) => {
  console.error("✗", e?.message ?? e);
  if (e?.response) console.error(JSON.stringify(e.response));
  process.exit(1);
});
