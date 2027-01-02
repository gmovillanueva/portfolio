import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createSender } from "../src/mail.server";
import { email } from "../src/content";

const draft = {
  subject: "Hello",
  message: "Test message",
  reply: "reader@example.com",
  website: "",
};
const request = vi.fn();
beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "test-only");
  vi.stubEnv("PORTFOLIO_MAIL_FROM", "sender@example.com");
  vi.stubGlobal(
    "fetch",
    request
      .mockReset()
      .mockImplementation(async () => Response.json({ id: "accepted" })),
  );
});
afterEach(() => vi.useRealTimers());
test("disabled configuration, invalid input and the spam trap never reach a provider", async () => {
  const send = createSender();
  for (const invalid of [
    { website: "https://example.org" },
    { subject: "Hello\r\nBcc: stranger" },
    { message: "  " },
    { message: "a".repeat(2001) },
    { reply: "bad" },
  ])
    expect(await send({ ...draft, ...invalid })).toBe("invalid");
  vi.stubEnv("RESEND_API_KEY", "");
  expect(await send(draft)).toBe("unavailable");
  expect(request).not.toHaveBeenCalled();
});
test("only the configured inbox receives plain text, with a validated reply address", async () => {
  expect(
    await createSender()({ ...draft, to: "other@example.com", html: "html" }),
  ).toBe("accepted");
  expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({
    from: "sender@example.com",
    reply_to: draft.reply,
    to: [email],
    subject: "[Portfolio] Hello",
    text: draft.message,
  });
});
test("failed and ambiguous responses never report success", async () => {
  request
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockRejectedValueOnce(new Error("timeout"));
  for (const result of ["unknown", "limited", "unknown"])
    expect(await createSender()(draft)).toBe(result);
});
test("per-address and global quotas apply before dispatch and expire", async () => {
  vi.useFakeTimers();
  const send = createSender();
  const first = send(draft);
  expect(await send({ ...draft, reply: draft.reply.toUpperCase() })).toBe(
    "limited",
  );
  expect(await first).toBe("accepted");
  vi.advanceTimersByTime(60000);
  expect(await send(draft)).toBe("accepted");
  for (let i = 0; i < 8; i++)
    expect(await send({ ...draft, reply: i + "@example.com" })).toBe(
      "accepted",
    );
  expect(await send({ ...draft, reply: "new@example.com" })).toBe("limited");
  vi.advanceTimersByTime(600000);
  expect(await send(draft)).toBe("accepted");
});
