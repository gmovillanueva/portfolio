import local from "./projects.json";
export { default as skills } from "./skills.json";

export const intro =
  "I build software from the React interface down to the PostgreSQL query, and I design the AWS infrastructure that keeps it running.";
export const bio =
  "I grew up in Texas taking electronics apart. I still like following a problem through every layer of a system. On a slow billing screen, that meant tracking a single filter from a React grid to the way PostgreSQL read an invoice.";
export const background =
  "My path has taken me through university work, startup work and freelancing to senior engineering at Texas Precious Metals. I’m also part of basdiacorp, where I helped build a modular harness for AI tools.";
export const review =
  "One question I bring to a design review is what happens when a request succeeds but the reply never arrives. For a payment, the answer determines what the operator sees, when a retry is safe and what evidence we need to reconcile the two systems.";

export const notes = [
  {
    id: "billing",
    title: "Tracing a slow billing query",
    text: "I traced a filter through React, FastAPI and PostgreSQL. Even with the grid rendering only visible rows, the summary still read large invoice documents. I moved the filter value into a dedicated column and checked the migration against the original calculation.",
  },
  {
    id: "workers",
    title: "Budgeting connections during a rollout",
    text: "A worker can run one task at a time and still reserve a whole pool of connections. I sized pools around actual concurrency and accounted for old and new workers running together. During rollout I checked the budget against live database sessions.",
  },
  {
    id: "cloud",
    title: "Scheduling AWS services around deployments",
    text: "I built a Terraform module to schedule development and test services. A deployment can hold a service open, and a developer can request more time. I tested overlapping requests and daylight saving changes, where a simple weekday schedule can give the wrong answer.",
  },
  {
    id: "agents",
    title: "Verifying changes across two repositories",
    text: "Two repositories can pass their own tests while disagreeing about an API. I built a prototype that runs the consumer against the proposed response and verifies that removing a required field breaks the check.",
  },
];

export const email = "willgmo.newton@gmail.com";
export const github = "https://github.com/gmovillanueva";
export const linkedin = "https://www.linkedin.com/in/gmownewton/";
export type Portfolio = {
  projects: {
    name: string;
    description: string;
    tech: string[];
    personal?: boolean;
    category?: string;
    caption?: string;
    repo?: string;
    image?: string;
    link?: string;
  }[];
  jobs: {
    title: string;
    company: string;
    detail?: string;
    image?: string;
    period?: string;
  }[];
};
export const fallback: Portfolio = {
  projects: local.projects,
  jobs: [
    {
      title: "Senior Software Engineer",
      company: "Texas Precious Metals",
      detail:
        "I write architecture decisions, review changes across services and plan production rollouts. One example is a database connection budget that accounts for both generations of workers during a deployment.",
    },
    {
      title: "Software Engineer",
      company: "Texas Precious Metals",
      detail:
        "My work at Texas Precious Metals spans React interfaces, Python APIs and PostgreSQL. I followed billing requests across those layers to isolate expensive reads and verify that changes preserved invoice totals.",
    },
    {
      company: "Lykkå Village",
      title: "Senior Fullstack Engineer",
      period: "Started Jun 2021",
      image: "/images/archive/Logo_001.webp",
      detail:
        "I addressed client-side rendering bottlenecks with Next.js and led the adoption of CircleCI and Harness for continuous integration and delivery.",
    },
    {
      company: "Lykkå Village",
      title: "Fullstack Software Engineer",
      period: "Jun 2018 – Jun 2021",
      image: "/images/archive/Logo_001.webp",
      detail:
        "I led accessibility improvements, built the mobile interface and established a shared style guide for design and engineering.",
    },
    {
      company: "Texas A&M University",
      title: "Junior Software Engineer",
      period: "Jun 2016 – Jun 2018",
      image: "/images/archive/tam-logo.png",
      detail:
        "I extended a monorepo to support private and public libraries, separated application logic into modules and documented the components for other engineers.",
    },
  ],
};
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
