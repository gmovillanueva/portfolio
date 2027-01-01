import { useState } from "react";
type NodeInfo = [label: string, detail: string];
type Flow = { title: string; nodes: [NodeInfo, NodeInfo, NodeInfo, NodeInfo] };
const flows: Record<string, Flow> = {
  storefront: {
    title: "Can we build against this schema?",
    nodes: [
      [
        "Query schema",
        "The build asks the GraphQL server which types and fields it supports. Follow the branch that matches the server’s reply.",
      ],
      [
        "Schema returned",
        "The server understood the query. Pass its schema straight to the generator.",
      ],
      [
        "Unknown field",
        "If the server explicitly rejects a newer introspection field, retry without that field. Stop on other errors, including a denied request.",
      ],
      [
        "Generate types",
        "Both paths need an actual schema. Without one, stop here. Otherwise generate the types the storefront compiles against.",
      ],
    ],
  },
  workers: {
    title: "Count connections during a rollout",
    nodes: [
      [
        "Pool size",
        "Take a fictional service with a hard cap of two connections per process, including overflow.",
      ],
      [
        "Steady state",
        "Four processes × two connections gives the running version a ceiling of eight connections.",
      ],
      [
        "Overlap",
        "While four replacements start, the old processes may still hold all eight connections. Budget for sixteen across both versions.",
      ],
      [
        "Headroom",
        "With twenty available slots, four remain for other clients at peak overlap. If migrations need five, stagger the rollout or reduce the pool size.",
      ],
    ],
  },
  releases: {
    title: "What has to be ready for a release?",
    nodes: [
      [
        "New service",
        "Imagine launching a small inventory app. The team needs a reachable service and a tested build.",
      ],
      [
        "Infrastructure",
        "Serve a basic health response first. Can the load balancer reach it at the expected address?",
      ],
      [
        "Application",
        "Run the inventory tests and record the image digest. A tag can move between testing and deployment.",
      ],
      [
        "Release",
        "Deploy the verified image to the working target. Check service health and keep the previous digest available for rollback.",
      ],
    ],
  },
  integration: {
    title: "Who decides whether to retry?",
    nodes: [
      [
        "Lost response",
        "Imagine a ticket booking that times out. The seat may already be yours.",
      ],
      [
        "Shared worker",
        "Keep a record of the attempt and its retry key. The worker can track elapsed time and enforce a retry budget.",
      ],
      [
        "Booking rules",
        "The booking code knows how to ask the venue whether a seat was reserved and what counts as a final answer.",
      ],
      [
        "Next action",
        "Show a confirmed reservation when the venue finds it. If the answer is still unknown, keep the booking pending while checking its status.",
      ],
    ],
  },
  billing: {
    title: "One filter, two scopes",
    nodes: [
      [
        "Filter request",
        "React sends the selected filters and page bounds to FastAPI. Changing page size should have no effect on the amount owed.",
      ],
      [
        "Page query",
        "PostgreSQL applies the filters and returns a bounded set of invoices. The browser only mounts the rows needed for the viewport.",
      ],
      [
        "Summary query",
        "The aggregate uses the same filters across all matches. A stored field avoids extracting the value from every JSON document during the scan.",
      ],
      [
        "Billing view",
        "The grid shows one page alongside the full total. The example below demonstrates how using a page subtotal can pass a small test and fail on a larger dataset.",
      ],
    ],
  },
  agents: {
    title: "Verifying a change across repositories",
    nodes: [
      [
        "Revision pair",
        "Pin the proposed API and client revisions together. A result from another pair cannot certify this change.",
      ],
      [
        "API producer",
        "Run the proposed API and capture the response. Checking only the ID can miss a field that the client relies on.",
      ],
      [
        "Client code",
        "Load the candidate client and its expectations. A local test using a saved fixture can still pass after the API has changed.",
      ],
      [
        "Contract check",
        "Feed the real candidate response to the candidate client. Remove a required field as a negative control to confirm the test detects the break.",
      ],
    ],
  },
  willos: {
    title: "What survives a mode switch?",
    nodes: [
      [
        "Mode switch",
        "TanStack Router changes the active route under a shared application layout. The selected section determines which terminal command to display.",
      ],
      [
        "URL state",
        "A shared link identifies a case study, a theme or an allowed read-only command. Anyone opening that URL can see this part of the state.",
      ],
      [
        "Local state",
        "Zustand keeps scrolling position and unfinished commands in memory. Session storage keeps terminal history through reloads in this tab.",
      ],
      [
        "Active view",
        "The route selects the GUI or terminal. Both views use the same portfolio data. Returning to the GUI restores the location saved before the switch.",
      ],
    ],
  },
};
export function Architecture({ id }: { id: string }) {
  const [selected, select] = useState(0);
  const flow = flows[id];
  if (!flow) return null;
  function node(i: number) {
    return (
      <button
        type="button"
        aria-pressed={i === selected}
        aria-controls="node-detail"
        onClick={() => select(i)}
      >
        <small>0{i + 1}</small>
        {flow.nodes[i][0]}
      </button>
    );
  }
  function wires(reverse: boolean) {
    return (
      <svg
        className={reverse ? "join" : ""}
        aria-hidden="true"
        viewBox="0 0 100 12"
        preserveAspectRatio="none"
      >
        {[1, 2].map((i) => (
          <path
            key={i}
            className={
              selected === 3 || selected === i || (selected === 0 && !reverse)
                ? "active"
                : ""
            }
            d={`M50 0 V3 Q50 6 ${i === 1 ? 46 : 54} 6 H${i === 1 ? 28 : 72} Q${i === 1 ? 24 : 76} 6 ${i === 1 ? 24 : 76} 9 V12`}
          />
        ))}
      </svg>
    );
  }
  return (
    <figure className="architecture" id="architecture">
      <figcaption>
        <em>Architecture</em>
        <h2>{flow.title}</h2>Select a step to inspect the flow.
      </figcaption>
      {id === "workers" ? (
        <div className="flow sequence">
          {flow.nodes.map(([label], i) => (
            <div key={label}>
              {i > 0 && (
                <svg aria-hidden="true">
                  <path
                    className={
                      selected === i || selected === i - 1 ? "active" : ""
                    }
                    d="M1 0V24"
                  />
                </svg>
              )}
              {node(i)}
            </div>
          ))}
        </div>
      ) : (
        <div className="flow">
          {node(0)}
          {wires(false)}
          <div>
            {node(1)}
            {node(2)}
          </div>
          {wires(true)}
          {node(3)}
        </div>
      )}
      <div id="node-detail" aria-live="polite">
        <strong>{flow.nodes[selected][0]}</strong>
        <p>{flow.nodes[selected][1]}</p>
      </div>
    </figure>
  );
}
