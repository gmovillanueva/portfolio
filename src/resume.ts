import { email, github, linkedin, skills, fallback } from "./content";

export const employer = fallback.jobs[0].company;
export const roles = fallback.jobs
  .map((job) => job.title)
  .reverse()
  .join(" → ");
export const highlights = [
  "Traced a slow billing screen from React through FastAPI to PostgreSQL. Separated the work of loading one page from calculating totals across all matches, then checked the numbers against the original results.",
  "Scheduled development and test services with Terraform on AWS. Accounted for late work, deployments and daylight saving changes.",
  "Linked rounding rules to the tests that check them so the next engineer can trace a decimal place back to a decision.",
];
export const builds = [
  ["basdiacorp", "Helped build a modular harness for AI tools."],
  [
    "Cross-repository checks",
    "Built a prototype that checks changes across two repositories by testing what happens when one app drops a field the other needs.",
  ],
  [
    "willos",
    "Combined two portfolios in one TypeScript app with TanStack Start and Zustand. Visitors can switch between a graphical site and a terminal without losing their place or an unfinished command.",
  ],
];
export const resumeText = [
  "William Newton · Senior Software Engineer",
  "mailto:" + email,
  github,
  linkedin,
  employer,
  roles,
  ...highlights,
  ...builds.map(([title, body]) => title + " — " + body),
  ...Object.entries(skills).map(
    ([title, items]) => title + " — " + items.join(", "),
  ),
  "/resume",
  "/resume.pdf",
].join("\n");
