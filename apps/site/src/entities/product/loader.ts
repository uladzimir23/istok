import * as fs from "node:fs";
import * as path from "node:path";
import { Product, type Product as ProductT, type ProductCategory, type CabinetSubCategory } from "./schema";

const PB_SNAPSHOT = path.resolve(process.cwd(), ".pb", "products.json");

let cache: ProductT[] | null = null;

function loadAll(): ProductT[] {
  if (cache) return cache;
  const arr = JSON.parse(fs.readFileSync(PB_SNAPSHOT, "utf8")) as unknown[];
  cache = arr
    .map((d) => Product.parse(d))
    .filter((p) => p.published)
    .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return cache;
}

export function getAllProducts(): ProductT[] {
  return loadAll();
}

export function getProductsByCategory(category: ProductCategory): ProductT[] {
  return loadAll().filter((p) => p.category === category);
}

export function getProductBySlug(
  category: ProductCategory,
  slug: string,
): ProductT | undefined {
  return loadAll().find((p) => p.category === category && p.slug === slug);
}

export type { CabinetSubCategory };

export function getCabinetSubCategory(p: ProductT): CabinetSubCategory | null {
  if (p.category !== "cabinets") return null;
  return p.subcategory ?? null;
}

export function getCabinetsBySub(sub: CabinetSubCategory): ProductT[] {
  return getProductsByCategory("cabinets").filter(
    (p) => getCabinetSubCategory(p) === sub,
  );
}

export function getCabinetBySubAndSlug(
  sub: CabinetSubCategory,
  slug: string,
): ProductT | undefined {
  return getCabinetsBySub(sub).find((p) => p.slug === slug);
}
