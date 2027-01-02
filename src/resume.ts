import { email, github, linkedin, skills, portfolio } from "./content";

export const employer = portfolio.jobs[0].company;
export const earlier = portfolio.jobs.filter((j) => j.company !== employer);
export const roles = portfolio.jobs
  .filter((j) => j.company === employer)
  .map((job) => job.title)
  .reverse()
  .join(" → ");
export const summary =
  "I build software for the people who use it and the engineers who run it. At Texas Precious Metals, I moved from customer portals and storefronts to building the AWS platform behind them.";
export const highlights = [
  "Built a multi-account AWS platform with Terraform and Atmos. Gave teams a shared ECS workflow to deploy and roll back services independently.",
  "Centralized retries, validation and reconciliation in a Python integration platform so each application could use the same rules. Added automated checks for imports across domain boundaries.",
  "Reduced manual card entry for accounting by building a monthly billing platform with batch review and stored payment methods. Tuned PostgreSQL queries while preserving invoice totals.",
  "Helped architect a headless Magento storefront and added GraphQL compatibility tests for older servers. Modernized a Django and Next.js customer portal.",
  "Mentored engineers through design reviews and sprint retrospectives. Standardized incident response and Datadog monitoring, and wrote the SOC 2 system description.",
];
export const builds = [
  [
    "AI developer tooling · basdiacorp",
    "Helped build a modular harness for AI tools so developers can swap individual components without rewriting the workflow.",
  ],
  [
    "Cross-repository verification",
    "Built a Python prototype that caught a missing API field when the client and server both passed their own tests. Independently replayed 52 regression cases on the synthetic project.",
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
