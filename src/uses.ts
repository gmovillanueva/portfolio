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
    "Terraform · AWS ECS · Docker",
    "Before a rollout I budget database connections for the period when two versions of the service are running. Then I compare the estimate with live sessions.",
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
  "I’m exploring how to verify work from coding agents when a change spans repositories. The question I keep coming back to is which checks need both applications running together.";
export const usesText = [
  ...tools.map(([area, stack, detail]) => area + " · " + stack + "\n" + detail),
  learning,
  "/uses",
].join("\n\n");
