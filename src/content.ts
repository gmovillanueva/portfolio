import local from "./projects.json";
import skills from "./skills.json";
export const bio =
  "I grew up in Texas taking electronics apart to see what made them tick. That curiosity took me from binary and Assembly to C++, web development, and a lifelong habit of building things for fun. I’ve worked at a university, at a startup, and as a freelancer.";
export const stack = Array.from(
  new Set([...Object.values(skills.skills[0]).flat(), "C#"]),
);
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
  jobs: { title: string; company: string; detail?: string; image?: string }[];
};
export const fallback: Portfolio = {
  projects: local.projects,
  jobs: ["Senior Software Engineer", "Software Engineer"].map((title) => ({
    title,
    company: "Texas Precious Metals",
  })),
};
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
