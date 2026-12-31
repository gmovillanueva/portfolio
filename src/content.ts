import local from "./projects.json";
export { default as skills } from "./skills.json";

export const intro =
  "I build software and the cloud infrastructure it runs on. Raised in Texas. Usually running Linux.";
export const bio =
  "I grew up taking electronics apart to see how they worked. These days I can lose an afternoon following a slow click from a React table down to a PostgreSQL query. Fewer tiny screws to lose.";
export const background =
  "I’ve worked at a university, at a startup, and as a freelancer. I’m also part of basdiacorp, where I helped build a modular harness for AI tools. Another rabbit hole I enjoy is figuring out how to check a coding agent’s work.";
export const review =
  "When I review payment code, I like to ask what happens if someone clicks Pay twice. I’ve also linked financial precision rules to the tests that check them, so the next person can see why a decimal place matters.";

export const notes = [
  {
    id: "billing",
    title: "Why is this table so slow?",
    text: "I traced a billing screen through React, FastAPI, and PostgreSQL. The browser needed one page of invoices. The totals needed every matching invoice. I worked on both, then checked the new math against the old math. Faster is nice. The pennies still have to agree.",
  },
  {
    id: "workers",
    title: "Is the worker actually working?",
    text: "A running process can sit there doing a whole lot of nothing. When I’m checking background jobs, I want to know when the last one finished. I also keep an eye on database connections during deploys, when the old and new workers can be around at the same time.",
  },
  {
    id: "cloud",
    title: "Does the test environment need a night shift?",
    text: "I used Terraform and AWS to schedule when development and test services run. The fun part was figuring out what should happen when someone’s working late, a deploy is in progress, or the clocks change on Sunday.",
  },
  {
    id: "agents",
    title: "Can two green test suites disagree?",
    text: "Yep. I built a prototype to check an AI coding agent’s changes across two repos. One app supplied data and the other used it. I deliberately took out a field the second app needed to make sure the check caught the break.",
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
        "I moved into this role after starting here as a Software Engineer.",
    },
    {
      title: "Software Engineer",
      company: "Texas Precious Metals",
      detail:
        "My first role at Texas Precious Metals. Next up, Senior Software Engineer.",
    },
  ],
};
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
