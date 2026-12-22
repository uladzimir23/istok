import { z } from "zod";

export const LeadStatus = z.enum(["new", "progress", "done"]);
export type LeadStatus = z.infer<typeof LeadStatus>;

export const Lead = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  productSlug: z.string().optional(),
  status: LeadStatus.default("new"),
  created: z.string().optional(),
});
export type Lead = z.infer<typeof Lead>;
