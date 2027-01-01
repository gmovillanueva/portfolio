import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { entries } from "../journal";
import { pageHead } from "../seo";

export const Route = createFileRoute("/journal")({
  validateSearch: z.object({ entry: z.string().optional().catch(undefined) }),
  head: () => pageHead("/journal"),
  component: Journal,
});
function Journal() {
  const { entry } = Route.useSearch();
  const article = entries.find((e) => e.id === entry);
  return (
    <div className="study journal">
      {article ? (
        <Link to="/journal">← All entries</Link>
      ) : (
        <Link to="/gui" hash="experience">
          ← Experience
        </Link>
      )}
      <div className="prompt">~/journal{article && "/" + article.id}</div>
      {article ? (
        <article>
          <h1>{article.title}</h1>
          {article.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Link to="/projects/$slug" params={{ slug: article.study }}>
            Read the related case study →
          </Link>
        </article>
      ) : (
        <>
          <h1>Engineering journal</h1>
          <p>Small things that sent me digging through the code.</p>
          {entries.map((e) => (
            <Link
              className="entry"
              key={e.id}
              to="/journal"
              search={{ entry: e.id }}
            >
              <small>{e.topic} · 1 min read</small>
              <h2>{e.title} →</h2>
              <p>{e.paragraphs[0]}</p>
            </Link>
          ))}
          <Link className="entry" to="/talk">
            <small>Lightning talk · 5 min</small>
            <h2>One page, two queries →</h2>
            <p>
              Walk through the billing investigation with a synthetic PostgreSQL
              benchmark.
            </p>
          </Link>
        </>
      )}
    </div>
  );
}
