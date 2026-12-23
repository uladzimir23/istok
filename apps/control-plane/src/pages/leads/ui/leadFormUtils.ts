import type { CartItem } from "@istok/pb-schemas";
import type { ProductRow } from "@/shared/lib/readers/products";

export interface CartItemForm {
  productId: string;
  qty: string;
  priceByn: string;
}

export function cartToForm(raw: unknown, products: ProductRow[]): CartItemForm[] {
  if (!Array.isArray(raw)) return [];
  return (raw as CartItem[])
    .filter((item) => item.name)
    .map((item) => {
      const found = products.find(
        (p) => p.raw["slug"] === item.slug || p.raw["name"] === item.name
      );
      return {
        productId: found ? String(found.raw["id"]) : "",
        qty: String(item.qty ?? 1),
        priceByn: String(item.priceByn ?? ""),
      };
    });
}

export function cartFromForm(forms: CartItemForm[], products: ProductRow[]): CartItem[] {
  const result: CartItem[] = [];
  for (const f of forms) {
    if (!f.productId || !f.priceByn) continue;
    const product = products.find((p) => String(p.raw["id"]) === f.productId);
    if (!product) continue;
    result.push({
      name: String(product.raw["name"]),
      slug: String(product.raw["slug"]),
      qty: Number(f.qty) || 1,
      priceByn: Number(f.priceByn),
    });
  }
  return result;
}

export function productPrice(product: ProductRow): string {
  const p = product.raw["priceByn"];
  return p ? `${Number(p).toLocaleString("ru-RU")} BYN` : "";
}
