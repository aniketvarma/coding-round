import { z } from 'zod';

// Google also adds scope, authuser and prompt, which z.object drops. A cancelled sign-in brings
// error=access_denied instead of a code, so it fails validation with a 400.
export const googleCallbackQuerySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});

export type GoogleCallbackQuery = z.infer<typeof googleCallbackQuerySchema>;

// What the API shares about a user. google_sub stays out: it's the same for this person in every
// app they sign into with Google, so sharing it would let others link their accounts.
export const userSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  name: z.string().nullable(),
});

export type User = z.infer<typeof userSchema>;

export const meResponseSchema = z.object({ data: userSchema });

export type MeResponse = z.infer<typeof meResponseSchema>;
