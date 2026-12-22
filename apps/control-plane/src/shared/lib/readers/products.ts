import { Product } from "@istok/pb-schemas";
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

export interface ProductPatch {
  name?: string;
  summary?: string;
  priceByn?: number | null;
  published?: boolean;
  badge?: "new" | "hit" | "order-only" | null;
}

export async function updateProduct(id: string, patch: ProductPatch): Promise<void> {
  await pb.collection("products").update(id, patch);
}

export async function uploadProductPhotos(id: string, files: File[]): Promise<void> {
  const form = new FormData();
  for (const f of files) form.append("photos", f);
  await pb.collection("products").update(id, form);
}

export async function deleteProduct(id: string): Promise<void> {
  await pb.collection("products").delete(id);
}
