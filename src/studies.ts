import { github } from "./content";

export const studies = [
  {
    id: "willos",
    name: "willos",
    title: "Keeping a terminal session intact across two interfaces",
    description:
      "I merged two portfolio apps and separated shareable URLs from the state of a visitor’s session.",
    tech: ["TypeScript", "React", "TanStack Start", "Zustand"],
    repo: github + "/portfolio",
    problem:
      "The original terminal and graphical portfolio had separate builds, project lists and navigation. Running gui left the terminal app. A visitor who returned had to reconstruct the session.",
    decision:
      "I moved both interfaces under a persistent TanStack Start layout. Routes identify the view and the content someone can share. Zustand holds unfinished commands, open panels and scroll position. Session storage keeps command history available after a reload.",
    tradeoff:
      "A shared URL can request a case study or a read-only command. I restricted that list so opening a link cannot clear a session or start a download. Server rendering also moved hosting to Node and Hono, where I handle static image delivery explicitly.",
    check:
      "I tested the same sequence at desktop and phone widths in Chromium. The tests change directories, switch views with an unfinished command, return to the prompt and reload. A separate test opens a URL that attempts to clear the session.",
    result:
      "Both interfaces now read the same project data. Visitors can return to a draft after switching modes and recover their history after a reload.",
  },
  {
    id: "billing",
    name: "Billing",
    title: "Reducing database reads in a billing queue",
    description:
      "I traced the cost of a filtered total to a single field inside an invoice document.",
    tech: ["React", "FastAPI", "PostgreSQL", "SQL"],
    problem:
      "Finance staff needed a page of invoices and totals for the full filtered set. The React grid sometimes mounted every row because its parent had no fixed height. Bounding the viewport fixed that rendering problem, but the total still took too long.",
    decision:
      "I followed the FastAPI request into PostgreSQL and compared execution plans with buffer counts. A covering index barely changed cold reads. The database still had to unpack large documents to evaluate a filter. I added a dedicated column, updated the import path and backfilled existing rows in batches.",
    tradeoff:
      "That choice added storage and work on writes. It also preserved the meaning of the filter. An existing column with a similar name represented a different business value and would have silently changed which invoices qualified.",
    check:
      "I compared every backfilled value with the original expression and kept the previous summary calculation as a reference. I deliberately omitted an outcome to confirm the tests caught it. The demo below illustrates a related failure with synthetic invoices.",
    result:
      "The migrated query read fewer database pages and returned the same totals in the benchmark. The measurement covers SQL execution. Browser rendering and operator time would need separate measurements.",
  },
  {
    id: "agents",
    name: "Agents",
    title: "Checking an AI-generated change across repositories",
    description:
      "I built a verification workflow that tests an API producer and its consumer at the proposed revisions.",
    tech: ["Python", "API contracts", "Regression testing"],
    problem:
      "The API and its client lived in separate repositories. The client tested against a fixture that could outlive the field it described. Both suites could pass while the proposed pair failed in use.",
    decision:
      "I built a local workflow that records the candidate revisions and runs the consumer against the response from the candidate producer. I tied the test results and independent review to those revisions so a later commit could not inherit an earlier result.",
    tradeoff:
      "Coordinating two working copies adds setup and review time. I reserve that work for changes that cross a service boundary. A change confined to one component can use its local checks.",
    check:
      "I ran a compatible pair, removed a required field and repeated the check. I also replayed the regression suite independently. When an early run stopped at a permission prompt, I marked it incomplete and repeated it from a clean start.",
    result:
      "The paired check exposed the missing field even when the isolated tests passed. The prototype demonstrated contract verification across repositories. Its effect on delivery time remains unmeasured.",
  },
];

export function studyPath(id: string) {
  return "/projects/" + id;
}
