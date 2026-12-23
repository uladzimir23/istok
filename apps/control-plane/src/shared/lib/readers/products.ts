import { Product } from "@istok/pb-schemas";
import type { ProductSize, MediaItem as MediaItemData, ProductSection, PricingTier } from "@istok/pb-schemas";
import { pb } from "../pb";
import type { RecordModel } from "pocketbase";

export interface ProductRow {
  raw: RecordModel;
  parsed: Product | null;
  errors: string[];
}

export async function getProducts(): Promise<ProductRow[]> {
  const raw = await pb.collection("products").getFullList({ sort: "name" });
  return raw.map((record) => {
    const result = Product.safeParse(record);
    if (result.success) {
      return { raw: record, parsed: result.data, errors: [] };
    }
    const errors = result.error.issues.map(
      (i) => `[${i.path.join(".")}] ${i.message}`
    );
    return { raw: record, parsed: null, errors };
  });
}

export async function getProduct(id: string): Promise<ProductRow> {
  const record = await pb.collection("products").getOne(id);
  const result = Product.safeParse(record);
  if (result.success) return { raw: record, parsed: result.data, errors: [] };
  const errors = result.error.issues.map((i) => `[${i.path.join(".")}] ${i.message}`);
  return { raw: record, parsed: null, errors };
}

export interface ProductPatch {
  name?: string;
  slug?: string;
  brand?: "istok" | "elis";
  summary?: string;
  priceByn?: number | null;
  badge?: "new" | "hit" | "order-only" | null;
  category?: "chairs" | "cabinets" | "spalnya";
  subcategory?: "komody" | "stoly" | "stelazhi" | "shkafy" | null;
  published?: boolean;
  indexable?: boolean;
  weight?: number | null;
  materials?: string[];
  options?: string[];
  colors?: { name: string; hex: string }[];
  sizes?: ProductSize[];
  gallery?: MediaItemData[];
  hero?: MediaItemData | null;
  sections?: ProductSection[];
  pricingTiers?: PricingTier[];
  updatedAt?: string;
}

export async function updateProduct(id: string, patch: ProductPatch): Promise<void> {
  await pb.collection("products").update(id, patch);
}

export async function uploadProductPhotos(id: string, files: File[]): Promise<void> {
  const form = new FormData();
  for (const f of files) form.append("photos", f);
  await pb.collection("products").update(id, form);
}

export async function createProduct(patch: ProductPatch): Promise<string> {
  const record = await pb.collection("products").create(patch);
  return record.id;
}

export async function deleteProduct(id: string): Promise<void> {
  await pb.collection("products").delete(id);
}
