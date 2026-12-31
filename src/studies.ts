import { github } from "./content";

export const studies = [
  {
    id: "willos",
    name: "willos",
    title: "Two portfolios, one source of truth",
    description:
      "What happens to a half-finished terminal session when you switch to the GUI?",
    tech: ["TypeScript", "React", "TanStack Start", "Zustand"],
    repo: github + "/portfolio",
    problem:
      "My terminal portfolio had a gui command. It worked beautifully, provided you were happy to leave the app entirely. The terminal ran on React and Vite, the visual site ran on Next.js, and each had its own idea of what belonged on my projects list.",
    decision:
      "I put both views under one TanStack Router layout. The URL decides which view you see. Zustand holds things you’d expect to find where you left them, like the project filter and terminal history. A server function reads Contentful and supplies the same data to both views, with a local copy for days when the CMS is out to lunch.",
    tradeoff:
      "Server rendering gives a direct link a readable first page. It also means running a server. I use Node and Hono to serve the Vite build, and the original WebP portrait ships as a static file. I gave up automatic image resizing in that move. Responsive versions are still on my list.",
    check:
      "I tested the trip in Chromium at desktop and phone widths. I opened the terminal, changed directories, read a project file, switched to the GUI and came back. The history survived the switch and a reload. A separate test checks that a shared URL can show a note without letting a link clear the session.",
    result:
      "The two views share a project list, and switching modes keeps the session intact.",
  },
  {
    id: "billing",
    name: "Billing",
    title: "The table got smaller. Why was it still slow?",
    description:
      "A page of invoices and a total for the whole month are two very different requests.",
    tech: ["React", "FastAPI", "PostgreSQL", "SQL"],
    problem:
      "A billing screen has two jobs. Show the invoices I can see, and tell me how much I owe across every invoice that matches my filters. One of those jobs gets cheaper when I shrink the page. Guess which one.",
    decision:
      "I followed a request from the React grid through FastAPI to PostgreSQL. I checked how many rows the browser mounted, then compared query plans and the number of database pages read. The useful clue was how much data the summary still had to inspect for a single filter.",
    tradeoff:
      "I worked on the grid and the summary separately. Keeping fewer rows on screen helped the browser. For the summary, I had to weigh the cost of doing extra work when invoices come in against paying for the same work on every read.",
    check:
      "I kept the previous calculation around as a reference. Then I deliberately left out one outcome to make sure the comparison failed. Once the totals agreed again, I could look at query performance without wondering whether I’d just made some money disappear.",
    result:
      "The revised calculation matched the reference on the cases I checked. I didn’t measure how much time people saved at the screen.",
  },
  {
    id: "agents",
    name: "Agents",
    title: "Two green test suites and one broken app",
    description:
      "How I checked an AI coding agent’s changes across two repositories by breaking the one thing they shared.",
    tech: ["Python", "API contracts", "Regression testing"],
    problem:
      "One repository produces an API response. Another reads it. An agent can change the first one, see a passing test suite and call it a day. Meanwhile, the second repo is happily testing against yesterday’s example.",
    decision:
      "I built a local prototype that checked both sides of the change together. I wanted to see what the consumer did with the actual candidate response. I also wanted proof that the check could fail, so I removed a field the consumer needed.",
    tradeoff:
      "Checking both repos takes more setup than running one suite. I’d spend that effort on changes that cross a boundary. For a typo in a button label, I’m willing to live dangerously.",
    check:
      "I ran the compatible pair first, then the deliberately broken pair. The missing field tripped the check. I also replayed the regression tests independently. That gave me a way to check the agent’s work without taking its word for it.",
    result:
      "The prototype caught the incompatible change. I’d need a separate study to say whether it helps a team ship faster.",
  },
];

export function studyPath(id: string) {
  return "/projects/" + id;
}
