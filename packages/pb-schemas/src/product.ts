import { z } from "zod";

export const ProductCategory = z.enum(["chairs", "cabinets", "spalnya"]);
export type ProductCategory = z.infer<typeof ProductCategory>;

export const CabinetSubCategory = z.enum(["komody", "stoly", "stelazhi", "shkafy"]);
export type CabinetSubCategory = z.infer<typeof CabinetSubCategory>;

export const Brand = z.enum(["istok"]);
export type Brand = z.infer<typeof Brand>;

export const BedDimensions = z.object({
  length: z.number().int().positive(),
  width: z.number().int().positive(),
});
export type BedDimensions = z.infer<typeof BedDimensions>;

export const TotalDimensions = z.object({
  length: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type TotalDimensions = z.infer<typeof TotalDimensions>;

export const ProductSize = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  bedDimensions: BedDimensions.optional(),
  totalDimensions: TotalDimensions,
});
export type ProductSize = z.infer<typeof ProductSize>;

export const MediaItem = z.object({
  src: z.string().min(1),
  alt: z.string(),
  type: z.enum(["photo", "render", "diagram"]).default("photo"),
});
export type MediaItem = z.infer<typeof MediaItem>;

export const ProductSection = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
});
export type ProductSection = z.infer<typeof ProductSection>;

export const PricingTier = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(1),
  priceByn: z.number().int().positive(),
  description: z.string().optional(),
});
export type PricingTier = z.infer<typeof PricingTier>;

export const Product = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: ProductCategory,
  subcategory: CabinetSubCategory.optional(),
  brand: Brand,
  name: z.string().min(1),
  summary: z.string().max(220).optional().default(""),
  sizes: z.array(ProductSize).min(1),
  weight: z.preprocess(
    (v) => (v === 0 || v === null ? undefined : v),
    z.number().positive().optional(),
  ),
  materials: z.array(z.string()).default([]),
  colors: z
    .array(z.object({ name: z.string(), hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/) }))
    .default([]),
  options: z.array(z.string()).default([]),
  sections: z.array(ProductSection).default([]),
  gallery: z.array(MediaItem).min(1),
  hero: MediaItem,
  priceByn: z.preprocess(
    (v) => (v === 0 || v === null ? undefined : v),
    z.number().int().positive().optional(),
  ),
  pricingTiers: z.array(PricingTier).default([]),
  badge: z.enum(["new", "hit", "order-only"]).optional(),
  published: z.boolean().default(true),
  indexable: z.boolean().default(true),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type Product = z.infer<typeof Product>;
