import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Architecture } from "../Architecture";
import { studies } from "../studies";
import { pageHead } from "../seo";

export const Route = createFileRoute("/diagrams")({
  validateSearch: z.object({ example: z.string().optional().catch(undefined) }),
  head: () => pageHead("/diagrams"),
  component: Diagrams,
});

function Diagrams() {
  const { example } = Route.useSearch();
  const current = studies.find((s) => s.id === example) ?? studies[0];
  return (
    <div className="study diagrams">
      <Link to="/gui" hash="projects">
        ← Projects
      </Link>
      <div className="prompt">~/diagrams</div>
      <h1>Architecture diagrams</h1>
      <div className="explorer">
        <nav aria-label="Diagram examples">
          {studies.map((s, i) => (
            <Link
              key={s.id}
              to="/diagrams"
              search={{ example: s.id }}
              resetScroll={false}
              data-selected={s === current}
              aria-current={s === current ? "page" : undefined}
            >
              <small>0{i + 1}</small> {s.name}
            </Link>
          ))}
        </nav>
        <div>
          <Architecture key={current.id} id={current.id} />
          <Link to="/projects/$slug" params={{ slug: current.id }}>
            Read the case study →
          </Link>
        </div>
      </div>
    </div>
  );
}
