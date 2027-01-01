import { fallback, slug, type Portfolio } from "./content";
import { z } from "zod";

const asset = z.object({ sys: z.object({ id: z.string() }) });
const fields = z.object({
  projectTitle: z.string().optional(),
  description: z.string().optional(),
  technology: z.array(z.string()).optional(),
  projectImage: asset.optional(),
  companyImage: asset.optional(),
  jobTitle: z.string().optional(),
  companyName: z.string().optional(),
  bulletPoints: z.string().optional(),
  startDate: z.string().default(""),
  endDate: z.string().nullish(),
  currentlyHere: z.boolean().optional(),
});
const deliveryResponse = z.object({
  items: z.array(z.unknown()),
  includes: z
    .object({
      Asset: z
        .array(
          asset
            .extend({
              fields: z.object({ file: z.object({ url: z.string() }) }),
            })
            .nullable()
            .catch(null),
        )
        .optional(),
    })
    .optional(),
});

async function entries(type: string) {
  const response = await fetch(
    "https://cdn.contentful.com/spaces/" +
      encodeURIComponent(process.env.CONTENTFUL_SPACE_ID!) +
      "/entries?content_type=" +
      type,
    {
      headers: {
        Authorization: "Bearer " + process.env.CONTENTFUL_ACCESS_TOKEN,
      },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!response.ok) throw Error("Contentful returned " + response.status);
  const data = deliveryResponse.parse(await response.json());
  const image = (link?: z.infer<typeof asset>) => {
    const url = data.includes?.Asset?.find((a) => a?.sys.id === link?.sys.id)
      ?.fields.file.url;
    return url?.startsWith("//images.ctfassets.net/")
      ? "https:" + url
      : undefined;
  };
  const items = data.items.flatMap((raw) => {
    const parsed = z.object({ fields }).safeParse(raw);
    if (!parsed.success) return [];
    const item = parsed.data.fields;
    return (
      type === "projects"
        ? item.projectTitle?.trim()
        : item.companyName?.trim() && item.jobTitle?.trim()
    )
      ? [item]
      : [];
  });
  if (data.items.length && !items.length) throw Error("No usable entries");
  return { items, image };
}
function jobPeriod(job: z.infer<typeof fields>) {
  const format = (date?: string | null) =>
    date && Number.isFinite(Date.parse(date))
      ? new Intl.DateTimeFormat("en-US", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(date))
      : undefined;
  const start = format(job.startDate);
  const end = job.currentlyHere ? "Present" : format(job.endDate);
  return start && end
    ? start + " – " + end
    : start
      ? "Started " + start
      : undefined;
}
async function readProjects() {
  const { items, image } = await entries("projects");
  const projects = [...fallback.projects];
  for (const p of items) {
    const title = p.projectTitle;
    if (!title) continue;
    const i = projects.findIndex((x) => slug(x.name) === slug(title));
    projects[i < 0 ? projects.length : i] = {
      ...projects[i],
      name: title,
      description: projects[i]?.description || p.description || "",
      tech: projects[i]?.tech ?? p.technology ?? [],
      image: image(p.projectImage) ?? projects[i]?.image,
    };
  }
  return projects;
}
async function readJobs() {
  const { items, image } = await entries("experience");
  const jobs = [...fallback.jobs];
  for (const j of items.sort(
    (a, b) => Date.parse(b.startDate) - Date.parse(a.startDate),
  )) {
    if (!j.jobTitle || !j.companyName) continue;
    const index = jobs.findIndex(
      (x) => x.title === j.jobTitle && x.company === j.companyName,
    );
    jobs[index < 0 ? jobs.length : index] = {
      title: j.jobTitle,
      company: j.companyName,
      detail: j.bulletPoints || jobs[index]?.detail,
      period: jobPeriod(j) ?? jobs[index]?.period,
      image: image(j.companyImage) ?? jobs[index]?.image,
    };
  }
  return jobs;
}

// Refresh each collection independently. Never merge a new snapshot into an
// old one, so deliberately unpublished entries disappear on successful reads.
function collection<T>(local: T, read: () => Promise<T>) {
  let last = local;
  let expires = 0;
  let pending: Promise<T> | undefined;
  return () => {
    if (pending) return pending;
    if (Date.now() < expires) return Promise.resolve(last);
    pending = read()
      .then((value) => {
        last = value;
        expires = Date.now() + 3600000;
        return value;
      })
      .catch(() => {
        expires = Date.now() + 60000;
        return last;
      })
      .finally(() => {
        pending = undefined;
      });
    return pending;
  };
}
const projects = collection(fallback.projects, readProjects);
const jobs = collection(fallback.jobs, readJobs);
let loading: Promise<Portfolio> | undefined;
export function load(): Promise<Portfolio> {
  if (!process.env.CONTENTFUL_SPACE_ID || !process.env.CONTENTFUL_ACCESS_TOKEN)
    return Promise.resolve(fallback);
  loading ??= Promise.all([projects(), jobs()])
    .then(([projects, jobs]) => ({ projects, jobs }))
    .finally(() => {
      loading = undefined;
    });
  return loading;
}
