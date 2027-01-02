import { z } from "zod";
import { email } from "./content";
import { draftSchema, type Outcome } from "./mail";

function config() {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = z.email().safeParse(process.env.PORTFOLIO_MAIL_FROM);
  return key && from.success ? { key, from: from.data } : undefined;
}
export const mailEnabled = () => Boolean(config());

// Keep quotas process-local, bounded and independent of forwarded IP headers.
export function createSender() {
  const attempts: number[] = [];
  const cooldown = new Map<string, number>();
  return async (input: unknown): Promise<Outcome> => {
    const settings = config();
    if (!settings) return "unavailable";
    const parsed = draftSchema.safeParse(input);
    if (!parsed.success) return "invalid";
    const { subject, message, reply } = parsed.data;
    const now = Date.now();
    while (attempts.length && attempts[0] <= now - 600000) attempts.shift();
    for (const [id, until] of cooldown) if (until <= now) cooldown.delete(id);
    const id = reply.toLowerCase();
    if (attempts.length >= 10 || cooldown.has(id)) return "limited";
    attempts.push(now);
    cooldown.set(id, now + 60000);
    try {
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + settings.key,
        },
        body: JSON.stringify({
          from: settings.from,
          to: [email],
          reply_to: reply,
          subject: "[Portfolio] " + (subject || "Hello from willos"),
          text: message,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (result.status === 429) return "limited";
      if (!result.ok) return "unknown";
      return z
        .object({ id: z.string().trim().min(1) })
        .safeParse(await result.json()).success
        ? "accepted"
        : "unknown";
    } catch {
      return "unknown";
    }
  };
}
export const sendMail = createSender();
