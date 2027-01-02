import { z } from "zod";

export const messageLimit = 2000;
export const subjectLimit = 150;
export const draftSchema = z.object({
  subject: z
    .string()
    .max(subjectLimit)
    .regex(/^[^\x00-\x1f\x7f]*$/)
    .trim(),
  message: z.string().max(messageLimit).trim().min(1),
  reply: z.string().max(254).trim().pipe(z.email()),
  website: z.literal(""),
});
export type Outcome =
  "accepted" | "limited" | "invalid" | "unavailable" | "unknown";
