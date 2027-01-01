import { pageHead } from "../seo";
import { Architecture } from "../Architecture";
import { Benchmark } from "../Benchmark";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { studies } from "../studies";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const study = studies.find((s) => s.id === params.slug);
    if (!study) throw notFound();
    return study;
  },
  head: ({ loaderData }) => pageHead("/projects/" + loaderData?.id),
  component: Study,
  notFoundComponent: () => (
    <Link to="/gui" hash="projects">
      Case study not found. Browse projects ↗
    </Link>
  ),
});

function Study() {
  const study = Route.useLoaderData();
  return (
    <div className="study">
      <Link to="/gui" hash="projects">
        ← All projects
      </Link>
      <div className="prompt">~/projects/{study.id}</div>
      <h1>{study.title}</h1>
      <div className="tags">
        {study.tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <p>{study.problem}</p>
      <Architecture key={study.id} id={study.id} />
      <Link to="/diagrams" search={{ example: study.id }}>
        Explore all diagrams →
      </Link>
      <h2>Approach and trade-offs</h2>
      <p>{study.decision}</p>
      <p>{study.tradeoff}</p>
      <h2>Verification</h2>
      <p>{study.check}</p>
      <p className="outcome">{study.result}</p>
      {study.id === "billing" ? (
        <>
          <Billing />
          <Link to="/talk">Open the five-minute talk →</Link>
          <Benchmark />
        </>
      ) : study.id === "agents" ? (
        <Contract />
      ) : study.id === "willos" ? (
        <div className="experiment">
          <h2>Try the round trip</h2>
          <p>
            Open the terminal, run <code>coffee</code>, then{" "}
            <code>gui projects</code>. Switch back to CLI. Your coffee should
            still be there.
          </p>
          <Link to="/cli" search={{ command: "projects" }}>
            Open willos ↗
          </Link>{" "}
          · <a href={study.repo}>View source ↗</a>
        </div>
      ) : null}
      <div className="more">
        <h2>More case studies</h2>
        {studies
          .filter((s) => s.id !== study.id)
          .map((s) => (
            <Link key={s.id} to="/projects/$slug" params={{ slug: s.id }}>
              {s.title} →
            </Link>
          ))}
      </div>
    </div>
  );
}

const invoices = Array.from({ length: 12 }, (_, i) => 125 * (i + 1));
const total = (rows: number[]) => rows.reduce((sum, cents) => sum + cents, 0);
const dollars = (cents: number) => "$" + (cents / 100).toFixed(2);

function Billing() {
  const [size, setSize] = useState(3);
  const [broken, setBroken] = useState(false);
  const reference = total(invoices);
  const visible = invoices.slice(0, size);
  const reported = total(broken ? visible : invoices);
  return (
    <div className="experiment">
      <h2>Try it with a dozen made-up invoices</h2>
      <p>
        Change the page size. The full total should stay put. Then introduce a
        bug that adds up only the visible rows.
      </p>
      <label>
        Rows per page{" "}
        <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {[3, 6, 12].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <p>Page one · {visible.map(dollars).join(" + ")}</p>
      <button aria-pressed={broken} onClick={() => setBroken(!broken)}>
        {broken ? "Restore full calculation" : "Introduce page-only bug"}
      </button>
      <output aria-live="polite">
        Expected {dollars(reference)} · Reported {dollars(reported)}
        <br />
        {reported !== reference
          ? "Mismatch — missing " + dollars(reference - reported)
          : broken
            ? "False pass — the whole dataset fits on one page. Try 3 rows."
            : "Totals match"}
      </output>
    </div>
  );
}

function Contract() {
  const [broken, setBroken] = useState(false);
  const response = broken ? { id: 7 } : { id: 7, label: "Coffee" };
  const read = (item: { label?: string }) => item.label?.toUpperCase();
  return (
    <div className="experiment">
      <h2>Try a change across repos</h2>
      <p>
        This small example uses a fictional menu API. Its test checks the ID.
        The menu tests its formatting with a saved coffee order.
      </p>
      <pre>{JSON.stringify(response, null, 2)}</pre>
      <button aria-pressed={broken} onClick={() => setBroken(!broken)}>
        {broken ? "Restore label" : "Remove label"}
      </button>
      <output aria-live="polite">
        API test · {response.id === 7 ? "pass" : "fail"}
        <br />
        Menu test · {read({ label: "Coffee" }) === "COFFEE" ? "pass" : "fail"}
        <br />
        Both together ·{" "}
        {read(response) === "COFFEE" ? "pass — COFFEE" : "fail — missing label"}
      </output>
    </div>
  );
}
