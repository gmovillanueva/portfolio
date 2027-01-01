import { email, github, linkedin, skills, portfolio } from "./content";

export const employer = portfolio.jobs[0].company;
export const earlier = portfolio.jobs.filter((j) => j.company !== employer);
export const roles = portfolio.jobs
  .filter((j) => j.company === employer)
  .map((job) => job.title)
  .reverse()
  .join(" → ");
export const summary =
  "I build cloud platforms and business applications. My work spans modernizing storefronts, designing APIs and giving teams a reliable way to release software on AWS.";
export const highlights = [
  "Built a multi-account AWS organization with Terraform and Atmos. Standardized ECS deployments across repositories so teams could release and roll back independently.",
  "Built a Python integration platform with shared retry and audit handling. Enforced domain boundaries with automated import checks.",
  "Reduced manual card entry for accounting by building a monthly billing platform with batch review and stored payment methods. Tuned PostgreSQL queries while preserving invoice totals.",
  "Helped architect a headless Magento storefront and added GraphQL compatibility tests for older servers. Modernized a Django and Next.js customer portal.",
  "Mentored engineers, introduced sprint retrospectives and standardized incident response and monitoring. Wrote the SOC 2 system description.",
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
