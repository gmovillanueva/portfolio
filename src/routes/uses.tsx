import { createFileRoute, Link } from "@tanstack/react-router";
import { tools, learning } from "../uses";
export const Route = createFileRoute("/uses")({
  head: () => ({ meta: [{ title: "Tools I use • William Newton" }] }),
  component: Uses,
});
function Uses() {
  return (
    <div className="study uses">
      <Link to="/gui" hash="about">
        ← About me
      </Link>
      <div className="prompt">~/uses</div>
      <h1>Tools I use</h1>
      <p>Here’s how I work, from a local checkout to a production rollout.</p>
      {tools.map(([area, stack, detail]) => (
        <div className="tool-row" key={area}>
          <h2>{area}</h2>
          <div>
            <strong>{stack}</strong>
            <p>{detail}</p>
          </div>
        </div>
      ))}
      <h2>What I’m exploring</h2>
      <p>{learning}</p>
      <Link to="/projects/$slug" params={{ slug: "agents" }}>
        Read the verification case study →
      </Link>
    </div>
  );
}
