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
  items: z.array(z.object({ fields })),
  includes: z
    .object({
      Asset: z
        .array(
          asset.extend({
            fields: z.object({ file: z.object({ url: z.string() }) }),
          }),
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
    const url = data.includes?.Asset?.find((a) => a.sys.id === link?.sys.id)
      ?.fields.file.url;
    return url?.startsWith("//images.ctfassets.net/")
      ? "https:" + url
      : undefined;
  };
  return { items: data.items.map((x) => x.fields), image };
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
async function readContent(): Promise<Portfolio> {
  if (!process.env.CONTENTFUL_SPACE_ID || !process.env.CONTENTFUL_ACCESS_TOKEN)
    return fallback;
  const projects = [...fallback.projects],
    jobs = [...fallback.jobs];
  await Promise.all([
    entries("projects")
      .then(({ items, image }) => {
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
      })
      .catch(() => console.warn("Using local projects")),
    entries("experience")
      .then(({ items, image }) => {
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
      })
      .catch(() => console.warn("Using local experience")),
  ]);
  return { projects, jobs };
}

// Share concurrent reads and refresh published entries hourly on each server.
let cached: { expires: number; value: Promise<Portfolio> } | undefined;
export function load() {
  if (!cached || cached.expires <= Date.now()) {
    cached = { expires: Date.now() + 3600000, value: readContent() };
  }
  return cached.value;
}
