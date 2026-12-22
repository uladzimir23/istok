// @generated — do not edit. Run: bun scripts/pb/gen-schemas.ts
import { z } from "zod";

export const User = z.object({
  password: z.unknown().optional(),
  tokenKey: z.string().min(1),
  email: z.string().email(),
  emailVisibility: z.boolean().optional(),
  verified: z.boolean().optional(),
  name: z.string().optional(),
  avatar: z.string().optional(),
  created: z.string(),
  updated: z.string(),
});
export type User = z.infer<typeof User>;
