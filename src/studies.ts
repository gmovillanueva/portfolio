import { github } from "./content";

export const studies = [
  {
    id: "storefront",
    name: "Storefront",
    title: "When a storefront outgrows its API",
    description:
      "I helped move a Magento storefront to headless commerce. A newer GraphQL client still had to build against older servers.",
    tech: ["Next.js", "Magento", "GraphQL", "GraphCommerce"],
    problem:
      "A shopper could still check out, yet we couldn’t build the next version of the storefront. Our client asked Magento to describe its GraphQL schema using a field that older servers didn’t recognize. That stopped code generation before the app could compile.",
    decision:
      "I moved schema generation into the build pipeline. I kept the full query as the first choice and added a smaller one for servers that explicitly rejected an unsupported field.",
    tradeoff:
      "Retrying every failed query would have been simpler to write. It would also have made a permissions problem look like a compatibility problem. I kept the fallback narrow so the build log could tell the two apart.",
    check:
      "I added CI tests for compatibility with older backends. The key question was whether the build still stopped when a response contained no schema. A successful HTTP request alone tells us very little here.",
    result:
      "We could check client upgrades against older servers before shipping the storefront. A missing schema still stops the build at the step where someone can act on it.",
  },
  {
    id: "workers",
    name: "Workers",
    title: "How many connections fit in a rollout?",
    description:
      "I budgeted database connections for the moment when two versions of a worker are running side by side.",
    tech: ["Python", "SQLAlchemy", "Celery"],
    problem:
      "A worker handles one job at a time. How much database capacity does it need? The answer changes when every process can open its own pool and a deployment temporarily doubles the number of processes.",
    decision:
      "I gave each pool a clear owner and sized it for the work that process could actually run. I counted both generations of workers during a rollout and left room for migrations and other database clients.",
    tradeoff:
      "A tighter pool can make a job wait. I’d rather see that wait at a busy worker than let one queue consume the connections every other service needs. If concurrency changes, the budget needs another look.",
    check:
      "I tested repeated jobs and checked which workers initialized a pool. During a rollout I compared the budget with live PostgreSQL sessions grouped by application name.",
    result:
      "The database had capacity to spare during the rollout I observed. A useful next test would hold a long job open across consecutive deployments to see how slowly the old generation drains.",
  },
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
    id: "releases",
    name: "Releases",
    title: "Who owns the first deploy?",
    description:
      "I built a multi-account AWS platform and gave application teams control over releases and rollbacks.",
    tech: ["AWS", "ECS", "Terraform", "Atmos", "GitHub Actions"],
    problem:
      "An empty ECS service poses a chicken-and-egg problem. The application team needs a working deployment target. The infrastructure team needs a running container to prove that traffic can reach it. I had to decide where one team’s job ended and the other’s began.",
    decision:
      "I built the AWS organization from scratch with Terraform and Atmos. I used a minimal image to get each service on its feet. Once I could reach it, the application pipeline took over image selection. Teams kept their own tests and release triggers while sharing the deployment workflow.",
    tradeoff:
      "A shared workflow gives a bad default a long reach. I made safeguards for services that can only run one instance at a time opt-in. Each team could choose the rollout behavior its application needed.",
    check:
      "I checked DNS, load balancing and health checks with the bootstrap image. For application releases, I verified the image digest and checked the exit code of the container running the migration. A task can start successfully and still fail its job.",
    result:
      "Teams can promote a tested image or roll back to a previous one without an infrastructure change. Terraform still manages the resources the application runs on.",
  },
  {
    id: "integration",
    name: "Integration",
    title: "Keeping business rules in one place",
    description:
      "I built a Python integration platform and turned the boundaries between business domains into automated checks.",
    tech: ["Python", "FastAPI", "Domain-driven design"],
    problem:
      "A customer portal and a background job can ask the same business question. If each implements the answer, the rules drift. I wanted a single place to change a rule while keeping related writes in one database transaction.",
    decision:
      "I chose a modular monolith. Each domain publishes a small API and keeps the implementation private. I separated the mechanics of retrying work from the business decision about whether it’s safe to try again.",
    tradeoff:
      "Keeping the code together simplifies transactions, but every domain shares a release schedule and a database connection budget. It also makes reaching into a neighboring package as easy as adding an import.",
    check:
      "I wrote import checks to enforce those boundaries. For example, a reusable worker can know how to record an attempt. If it imports a payment rule to decide what that attempt means, the check fails.",
    result:
      "Teams could reuse the same operations across applications. When I updated the customer portal, the browser could submit a registration in one request and show its status while the server coordinated the work.",
  },
  {
    id: "billing",
    name: "Billing",
    title: "Reducing database reads in a billing queue",
    description:
      "I traced the cost of a filtered total to a single field inside an invoice document.",
    tech: ["React", "FastAPI", "PostgreSQL", "SQL"],
    problem:
      "I built a monthly billing platform so accounting could review eligible invoices in batches and use stored payment methods. That cut manual card entry. Staff still needed to see the total for every matching invoice while paging through the list. The React grid sometimes mounted every row because its parent had no fixed height. Bounding the viewport fixed that rendering problem, but the total still took too long.",
    decision:
      "I followed the FastAPI request into PostgreSQL and compared execution plans with buffer counts. A covering index barely changed cold reads. The database still had to unpack large documents to evaluate a filter. I added a dedicated column, updated the import path and backfilled existing rows in batches.",
    tradeoff:
      "That choice added storage and work on writes. It also preserved the meaning of the filter. An existing column with a similar name represented a different business value and would have silently changed which invoices qualified.",
    check:
      "I compared every backfilled value with the original expression and kept the previous summary calculation as a reference. I deliberately omitted an outcome to confirm the tests caught it. The demo below illustrates a related failure with synthetic invoices.",
    result:
      "I kept document reads for the visible page and used the new column for the full total. The separate synthetic benchmark below measures the SQL trade-off. It doesn’t measure time saved by accounting.",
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
      "I ran a compatible pair, removed a required field and repeated the check. I independently replayed 52 regression cases on the synthetic prototype and checked that each worker had read its own instructions. When an early run stopped at a permission prompt, I marked it incomplete and repeated it from a clean start.",
    result:
      "The paired check exposed the missing field even when the isolated tests passed. The prototype demonstrated contract verification across repositories. Its effect on delivery time remains unmeasured.",
  },
];

export function studyPath(id: string) {
  return "/projects/" + id;
}
