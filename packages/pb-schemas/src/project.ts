import { z } from "zod";

export const ProjectMedia = z.object({
  src: z.string().min(1),
  alt: z.string(),
});
export type ProjectMedia = z.infer<typeof ProjectMedia>;

export const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  objectType: z.string().min(1),
  city: z.string().min(1),
  year: z.number().int().gte(2000).lte(2100),
  delivered: z.string().min(1),
  hero: ProjectMedia,
  summary: z.string().max(400).optional(),
  published: z.boolean().default(true),
});
export type Project = z.infer<typeof Project>;
