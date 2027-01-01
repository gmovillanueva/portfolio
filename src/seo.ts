import { studies } from "./studies";

export const origin = new URL(
  import.meta.env.VITE_SITE_URL || "https://willnewton.tech",
).origin;
type Page = {
  title: string;
  description: string;
  card: string;
  headline: string;
};
export const pages: Record<string, Page> = {
  "/": {
    title: "William Newton • Senior Software Engineer",
    description:
      "Explore William Newton’s work in full-stack software, PostgreSQL performance, AWS infrastructure and AI developer tooling.",
    card: "home",
    headline: "William Newton",
  },
  "/cli": {
    title: "willos • William Newton",
    description:
      "Explore William Newton’s interactive terminal portfolio. Browse projects, read engineering notes and play Snake in willos.",
    card: "cli",
    headline: "willos",
  },
  "/journal": {
    title: "Engineering journal • William Newton",
    description:
      "Short notes from William Newton on debugging React, checking API contracts and getting invoice totals right.",
    card: "journal",
    headline: "Engineering journal",
  },
  "/talk": {
    title: "One page, two queries • William Newton",
    description:
      "A five-minute talk about tracing a slow billing screen from a React grid to a PostgreSQL filter, with reproducible synthetic measurements.",
    card: "talk",
    headline: "One page, two queries",
  },
  "/diagrams": {
    title: "Architecture diagrams • William Newton",
    description:
      "Explore interactive diagrams of a storefront build, worker capacity, cloud releases, billing queries and developer tools.",
    card: "diagrams",
    headline: "Architecture diagrams",
  },
  "/uses": {
    title: "Tools I use • William Newton",
    description:
      "How William Newton uses Linux, React, Python, PostgreSQL and Terraform from a local checkout to production.",
    card: "uses",
    headline: "Tools I use",
  },
  "/resume": {
    title: "William Newton • Résumé",
    description:
      "William Newton’s senior software engineering experience, technical skills and selected projects, with a printable one-page résumé.",
    card: "resume",
    headline: "Engineering résumé",
  },
  ...Object.fromEntries(
    studies.map((s) => [
      "/projects/" + s.id,
      {
        title: s.title + " • William Newton",
        description: s.description,
        card: "project-" + s.id,
        headline: s.title,
      },
    ]),
  ),
};
export function pageHead(path: string) {
  const page = pages[path];
  if (!page)
    return {
      meta: [
        { title: "Page not found • William Newton" },
        { name: "robots", content: "noindex" },
      ],
    };
  const { title, description, card } = page;
  const url = origin + path;
  const image = origin + "/images/social/" + card + ".png";
  const alt =
    title +
    " · " +
    (path === "/cli" ? "ASCII portrait" : "William Newton’s portfolio");
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        property: "og:type",
        content: path.startsWith("/projects/") ? "article" : "website",
      },
      { property: "og:site_name", content: "William Newton" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: alt },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
