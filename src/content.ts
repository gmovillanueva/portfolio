import local from "./projects.json";
export { default as skills } from "./skills.json";

export const intro =
  "I build software for people on both sides of a release, from customer portals to AWS platforms and tools that check AI-generated code.";
export const bio =
  "I grew up in Texas taking electronics apart. In 2003, I started wondering how a computer knew what I was doing. I still like following a question through every layer of a system. On a slow billing screen, that meant tracking a single filter from a React grid to the way PostgreSQL read an invoice.";
export const background =
  "I got here by way of Texas A&M, a startup and some freelance work. At Texas Precious Metals, I went from modernizing a storefront to building the platform we use to ship software. I’m also part of basdiacorp, where I helped build a modular harness for AI tools.";
export const review =
  "In planning meetings, I ask what could go wrong even if the code change is tiny. A retry might take a line of code. Deciding what to show someone who clicked “Pay” and never got an answer takes a conversation with accounting.";

export const notes = [
  {
    id: "billing",
    title: "Tracing a slow billing query",
    text: "I traced a filter through React, FastAPI and PostgreSQL. Even with the grid rendering only visible rows, the summary still read large invoice documents. I moved the filter value into a dedicated column and checked the migration against the original calculation.",
  },
  {
    id: "releases",
    title: "What did we actually deploy?",
    text: "A release tag is easy to read, but someone can move it. I kept the tag for people and passed the image digest to the deployment workflow. That gives a reviewer a way to trace a running container back to the exact build we tested.",
  },
  {
    id: "integration",
    title: "What does “payment attempted” tell us?",
    text: "I introduced a shared vocabulary for planning, code and documentation. An invoice records what someone owes. A payment attempt records what we tried. If the request times out, we still need evidence of the outcome before we decide whether to try again.",
  },
  {
    id: "storefront",
    title: "Building against an older GraphQL server",
    text: "I moved storefront schema generation into CI and taught the build to recognize when an older server didn’t support a field in the schema query. Only that error triggers a simpler query. A missing schema still stops the build.",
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
export const portfolio: Portfolio = {
  projects: local.projects,
  jobs: [
    {
      title: "Senior Software Engineer",
      company: "Texas Precious Metals",
      detail:
        "I built a multi-account AWS platform and standardized releases across applications. I also wrote our SOC 2 system description, established common practices for incident response and Datadog monitoring, and mentored engineers through design reviews and sprint retrospectives.",
    },
    {
      title: "Software Engineer",
      company: "Texas Precious Metals",
      detail:
        "I helped architect the move to a headless Magento storefront and modernized a Django and Next.js customer portal. I also consolidated the deployment pipelines for a legacy PHP application and changed its migration runner to reuse a single database connection.",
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
