/**
 * Prebuild-экспорт PocketBase → JSON-снапшот + фото (ADR-010/011, static+rebuild).
 * Loader'ы читают снапшот синхронно; фото из PB file-полей скачиваются в
 * public/images/pb/<slug>/ и бандлятся в статику.
 *
 * Запуск (PB на :8090): bun scripts/pb/export.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";
import PocketBase from "pocketbase";
import { Product } from "../../src/entities/product/schema";
import { Project } from "../../src/entities/project/schema";

const URL = process.env.PB_URL ?? "http://127.0.0.1:8090";
const OUT = path.resolve(process.cwd(), ".pb");
const PUBLIC_PB = path.resolve(process.cwd(), "public", "images", "pb");

const pb = new PocketBase(URL);
pb.autoCancellation(false);

// PB-запись → чистый объект под Zod: убираем системные/служебные поля, пустые
// optional-числа (PB отдаёт 0) → undefined.
// JSON-поля-массивы: PB отдаёт null при отсутствии данных — удаляем, чтобы
// Zod-дефолты (.default([])) сработали (они не заменяют null, только undefined).
function clean(r: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...r };
  for (const k of ["id", "collectionId", "collectionName", "created", "updated", "expand", "photos", "photo"]) {
    delete out[k];
  }
  if (out.priceByn === 0) delete out.priceByn;
  if (out.weight === 0) delete out.weight;
  if (out.summary === "") delete out.summary;
  // PB возвращает "" для незаполненных select-полей → Zod-enum упадёт
  if (out.subcategory === "") delete out.subcategory;
  for (const k of ["materials", "colors", "options", "sections", "pricingTiers"]) {
    if (out[k] === null) delete out[k];
  }
  return out;
}

async function downloadFile(collection: string, id: string, slug: string, filename: string): Promise<string | null> {
  const dir = path.join(PUBLIC_PB, collection, slug);
  fs.mkdirSync(dir, { recursive: true });
  const res = await fetch(`${URL}/api/files/${collection}/${id}/${filename}`);
  if (!res.ok) return null;
  fs.writeFileSync(path.join(dir, filename), Buffer.from(await res.arrayBuffer()));
  return `/images/pb/${collection}/${slug}/${filename}`;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // ── products ──────────────────────────────────────────────────────────────
  const rawProducts = await pb.collection("products").getFullList({ sort: "name" });
  const products = [];
  for (const r of rawProducts) {
    const photos = (r.photos as string[]) ?? [];
    const obj = clean(r);
    if (photos.length) {
      // PB-фото перекрывают legacy-пути: первое — обложка (hero), все — gallery.
      const downloaded: string[] = [];
      for (const f of photos) {
        const src = await downloadFile("products", r.id as string, r.slug as string, f);
        if (src) downloaded.push(src);
      }
      if (downloaded.length) {
        obj.hero = { src: downloaded[0], alt: obj.name };
        obj.gallery = downloaded.map((src) => ({ src, alt: obj.name }));
      }
    } else {
      // Нет PB-фото — legacy-пути из MDX больше не существуют в статике,
      // ставим плейсхолдер чтобы страница рендерилась без 404.
      const placeholder = "/images/no-photo.svg";
      obj.hero = { src: placeholder, alt: obj.name as string };
      obj.gallery = [{ src: placeholder, alt: obj.name as string }];
    }
    products.push(Product.parse(obj));
  }
  fs.writeFileSync(path.join(OUT, "products.json"), JSON.stringify(products, null, 2));
  console.log(`✓ products: ${products.length} → .pb/products.json`);

  // ── projects ──────────────────────────────────────────────────────────────
  const rawProjects = await pb.collection("projects").getFullList({ sort: "order" });
  const projects = [];
  for (const r of rawProjects) {
    const photoFile = r.photo as string | undefined;
    const obj = clean(r);
    if (photoFile) {
      const src = await downloadFile("projects", r.id as string, r.slug as string, photoFile);
      if (src) {
        const existingAlt = (r.hero as { alt?: string } | null)?.alt ?? `${r.objectType} ${r.city}`;
        obj.hero = { src, alt: existingAlt };
      }
    }
    projects.push(Project.parse(obj));
  }
  fs.writeFileSync(path.join(OUT, "projects.json"), JSON.stringify(projects, null, 2));
  console.log(`✓ projects: ${projects.length} → .pb/projects.json`);
  console.log("done");
}

main().catch((e) => {
  console.error("✗", e?.message ?? e);
  process.exit(1);
});
