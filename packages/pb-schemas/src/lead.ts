import { z } from "zod";

export const LeadStatus = z.enum(["new", "progress", "ordered", "paid", "done", "cancelled"]);
export type LeadStatus = z.infer<typeof LeadStatus>;

export const CartItem = z.object({
  name: z.string(),
  slug: z.string().optional(),
  qty: z.number().default(1),
  priceByn: z.number(),
});
export type CartItem = z.infer<typeof CartItem>;

export const Lead = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  productSlug: z.string().optional(),
  status: LeadStatus.default("new"),
  cart: z.array(CartItem).default([]),
  totalByn: z.number().nullable().optional(),
  notes: z.string().optional(),
  created: z.string().optional(),
});
export type Lead = z.infer<typeof Lead>;
