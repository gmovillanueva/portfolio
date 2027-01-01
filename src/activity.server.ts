import { z } from "zod";

// Use only the public event stream. Never forward visitor cookies or GitHub credentials.
const event = z.object({
  public: z.literal(true),
  actor: z.object({ login: z.literal("gmovillanueva") }),
  repo: z.object({
    name: z
      .string()
      .regex(/^[a-z\d-]+\/[a-z\d._-]+$/i)
      .refine((n) => ![".", ".."].includes(n.split("/")[1])),
  }),
  created_at: z.iso.datetime(),
  type: z.string(),
  payload: z.object({
    head: z.string().optional(),
    number: z.number().int().positive().optional(),
    action: z.string().optional(),
    pull_request: z
      .object({
        number: z.number().int().positive().optional(),
        merged: z.boolean().optional(),
      })
      .optional(),
    release: z.object({ tag_name: z.string() }).optional(),
  }),
});
type Item = { repo: string; date: string; label: string; url: string };
export function publicItems(raw: unknown) {
  const list = z.array(z.unknown()).parse(raw);
  const items: Item[] = [];
  let valid = false;
  for (const row of list) {
    const parsed = event.safeParse(row);
    if (!parsed.success) continue;
    valid = true;
    const {
      repo: { name: repo },
      created_at: date,
      payload: p,
      type,
    } = parsed.data;
    const base = "https://github.com/" + repo;
    if (
      type === "PushEvent" &&
      p.head &&
      /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(p.head) &&
      !/^0+$/.test(p.head)
    ) {
      items.push({
        repo,
        date,
        label: "Pushed " + p.head.slice(0, 7),
        url: base + "/commit/" + p.head,
      });
    } else if (type === "PullRequestEvent") {
      const number = p.number ?? p.pull_request?.number;
      const action =
        p.action === "opened"
          ? "Opened"
          : p.action === "closed" && p.pull_request?.merged
            ? "Merged"
            : null;
      if (action && number)
        items.push({
          repo,
          date,
          label: action + " PR #" + number,
          url: base + "/pull/" + number,
        });
    } else if (
      type === "ReleaseEvent" &&
      p.action === "published" &&
      p.release &&
      /^[a-z0-9][a-z0-9._-]{0,60}$/i.test(p.release.tag_name)
    ) {
      const tag = p.release.tag_name;
      items.push({
        repo,
        date,
        label: "Released " + tag,
        url: base + "/releases/tag/" + tag,
      });
    }
  }
  if (list.length && !valid) throw new Error("Unexpected GitHub response");
  items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return items
    .filter(
      (item, i) => items.findIndex((other) => other.url === item.url) === i,
    )
    .slice(0, 5);
}
export function activityCache(request = fetch, now = Date.now) {
  let items: Item[] | undefined;
  let expiry = 0,
    stale = false;
  let pending: Promise<void> | undefined;
  async function refresh() {
    try {
      const init = {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "willos-portfolio",
        },
        signal: AbortSignal.timeout(4000),
      };
      const response = await request(
        "https://api.github.com/users/gmovillanueva/events/public?per_page=100",
        init,
      );
      if (!response.ok) throw new Error("GitHub unavailable");
      const next = publicItems(await response.json());
      await Promise.all(
        next.map(async (item) => {
          const sha = item.url.split("/commit/")[1];
          if (!sha) return;
          try {
            const result = await request(
              "https://api.github.com/repos/" + item.repo + "/commits/" + sha,
              init,
            );
            if (!result.ok) return;
            const parsed = z
              .object({ commit: z.object({ message: z.string() }) })
              .parse(await result.json());
            const title = parsed.commit.message.split(/\r?\n/)[0].trim();
            if (title) item.label = title.slice(0, 100);
          } catch {
            // A missing commit title still leaves a verified public event link.
          }
        }),
      );
      items = next;
      stale = false;
      expiry = now() + 15 * 60_000;
    } catch {
      stale = true;
      expiry = now() + 5 * 60_000;
    }
  }
  return async () => {
    if (now() >= expiry) {
      pending ??= refresh().finally(() => {
        pending = undefined;
      });
      await pending;
    }
    return { items: items ?? [], stale };
  };
}
export const loadActivity = activityCache();
