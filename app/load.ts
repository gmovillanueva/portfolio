import { fallback, slug, type Portfolio } from "./content";
type Fields = {
  projectTitle: string;
  description: string;
  technology: string[];
  projectImage?: Asset;
  companyImage?: Asset;
  jobTitle: string;
  companyName: string;
  bulletPoints: string;
  startDate: string;
};
type Asset = { sys: { id: string } };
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
      next: { revalidate: 3600 },
    },
  );
  if (!response.ok) throw Error("Contentful returned " + response.status);
  const data: {
    items: { fields: Fields }[];
    includes?: { Asset: (Asset & { fields: { file: { url: string } } })[] };
  } = await response.json();
  const image = (asset?: Asset) => {
    const url = data.includes?.Asset?.find((a) => a.sys.id === asset?.sys.id)
      ?.fields.file.url;
    return url?.startsWith("//images.ctfassets.net/")
      ? "https:" + url
      : undefined;
  };
  return { items: data.items.map((x) => x.fields), image };
}
export async function load(): Promise<Portfolio> {
  if (!process.env.CONTENTFUL_SPACE_ID || !process.env.CONTENTFUL_ACCESS_TOKEN)
    return fallback;
  const projects = [...fallback.projects],
    jobs = [...fallback.jobs];
  await Promise.all([
    entries("projects")
      .then(({ items, image }) => {
        for (const p of items) {
          if (!p.projectTitle) continue;
          const i = projects.findIndex(
            (x) => slug(x.name) === slug(p.projectTitle),
          );
          projects[i < 0 ? projects.length : i] = {
            ...projects[i],
            name: p.projectTitle,
            description: p.description ?? "",
            tech: p.technology ?? [],
            image: image(p.projectImage),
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
            detail: j.bulletPoints,
            image: image(j.companyImage),
          };
        }
      })
      .catch(() => console.warn("Using local experience")),
  ]);
  return { projects, jobs };
}
