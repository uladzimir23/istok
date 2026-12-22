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
