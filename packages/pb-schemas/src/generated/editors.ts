// @generated — do not edit. Run: bun scripts/pb/gen-schemas.ts
import { z } from "zod";

export const Editor = z.object({
  name: z.string().optional(),
  password: z.unknown().optional(),
  tokenKey: z.string().min(1),
  email: z.string().email(),
  emailVisibility: z.boolean().optional(),
  verified: z.boolean().optional(),
});
export type Editor = z.infer<typeof Editor>;
