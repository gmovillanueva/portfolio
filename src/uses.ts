export const tools = [
  [
    "Environment",
    "Linux · Bash · Git",
    "I usually work in Linux. When a failure spans two repositories, I keep a working tree for each revision so I can replay the same pair after a fix.",
  ],
  [
    "Interfaces",
    "TypeScript · React · TanStack",
    "For data grids I start with what the user needs to see. I check how many rows mount in the browser and which filters belong in the URL.",
  ],
  [
    "APIs and data",
    "Python · FastAPI · PostgreSQL",
    "I use EXPLAIN with ANALYZE and BUFFERS to see where a query spends its time. I compare the rows returned as carefully as the pages read.",
  ],
  [
    "Infrastructure",
    "Terraform · Atmos · AWS ECS",
    "I use Atmos to give a service a common definition across environments. When I review a Terraform plan, I look for what needs to vary, like capacity, and what should stay consistent, like ownership tags.",
  ],
  [
    "Observability",
    "OpenTelemetry · Datadog",
    "I follow a request from the browser to the API and database. For a recurring worker I also want to know when it last finished a job.",
  ],
  [
    "Verification",
    "pytest · Playwright · GitHub Actions",
    "I use pytest for service behavior and Playwright for the paths people take through an app. For a regression, I first make sure the test fails against the broken version.",
  ],
];
export const learning =
  "I’m testing when an extra review step helps with coding agents. For a small, self-contained task I’m trying a single session. When a change crosses an API boundary, I want an independent check that runs the client against the proposed API.";
export const usesText = [
  ...tools.map(([area, stack, detail]) => area + " · " + stack + "\n" + detail),
  learning,
  "/uses",
].join("\n\n");
