import { email, github, linkedin, skills, fallback } from "./content";

export const employer = fallback.jobs[0].company;
export const earlier = fallback.jobs.filter((j) => j.company !== employer);
export const roles = fallback.jobs
  .filter((j) => j.company === employer)
  .map((job) => job.title)
  .reverse()
  .join(" → ");
export const summary =
  "I build full-stack applications and the infrastructure they run on. I specialize in PostgreSQL performance, background processing and release engineering across distributed services.";
export const highlights = [
  "Reduced cold reads on a PostgreSQL billing query by moving a filter out of large JSON documents. Updated ingestion, backfilled existing data in batches and verified every migrated value against the original expression.",
  "Redesigned database connection management for background workers. Defined pool ownership and capacity limits for overlapping deployments, then verified available headroom during a production rollout.",
  "Built a reusable Terraform module to schedule AWS ECS services in development and test environments. Added deployment holds and timed overrides so engineers could extend a session safely.",
  "Authored architecture decisions on resource ownership and retry handling. Connected financial precision rules to regression tests so reviewers can trace a requirement to the code that enforces it.",
];
export const builds = [
  [
    "AI developer tooling · basdiacorp",
    "Helped build a modular harness for AI tools so developers can swap individual components without rewriting the workflow.",
  ],
  [
    "Cross-repository verification",
    "Built a Python prototype to validate agent changes across an API and its client. Reproduced a contract failure that isolated test suites missed and independently replayed the regression suite.",
  ],
];
export const resumeText = [
  "William Newton · Senior Software Engineer",
  "mailto:" + email,
  github,
  linkedin,
  summary,
  employer,
  roles,
  ...highlights,
  ...earlier.map((j) => [j.company, j.title, j.period, j.detail].join(" · ")),
  ...builds.map(([title, body]) => title + " — " + body),
  ...Object.entries(skills).map(
    ([title, items]) => title + " — " + items.join(", "),
  ),
  "/resume",
  "/resume.pdf",
].join("\n");
