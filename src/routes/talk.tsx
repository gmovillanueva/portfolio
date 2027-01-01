import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";
import report from "../billing-results.json";
import { pageHead } from "../seo";

const slides = [
  {
    title: "One page, two queries",
    text: "Accounting needs to see the first page of invoices and the total for every match. Which number should change when I double the page size?",
    visual: "12 matching invoices\n↓\n3 visible rows  ·  1 full total",
    notes:
      "Start with a dozen invoices and ask the audience to picture a page of three. If the total changes when we ask for six rows, we’ve answered the wrong question. That distinction gave me a way to separate the cost of putting rows on screen from the cost of calculating the total. I wanted to know what each part did as the number of invoices grew.",
  },
  {
    title: "Count the rows twice",
    text: "A grid can render a handful of rows while the database still has to examine every invoice.",
    visual: "Browser → visible rows\nDatabase → all matches",
    notes:
      "I checked how many rows React mounted. The grid needed a bounded viewport for virtualization to work. Fixing that helped the browser, but the summary was still slow. Follow the request through FastAPI. One query can stop once it has a page. The other needs the whole filtered set. Ask which one you’d expect to get slower as the month goes on.",
  },
  {
    title: "Find the expensive field",
    text: "I compared query plans and buffer reads. A filter inside a large JSON document kept the summary doing extra work.",
    visual: "document → region → compare\n           region → compare",
    notes:
      "A covering index barely changed cold reads. The filter still needed a value inside the document. I moved that value into a column and kept the document for the detail view. There was already a column with a similar name, but it meant something else. Before changing the read path, I checked every backfilled value against the original expression. A faster query that counts different invoices is a bug.",
  },
  {
    title: "Measure the same work",
    text: "Median execution time in milliseconds on generated invoices. Both queries match the reference count and total.",
    notes:
      "This is a separate experiment you can reproduce locally. Both queries scan the same unindexed table. One extracts a region from JSONB and the other reads a generated column. I alternate the order after warming up each query. Read the last row aloud. These are warm PGlite measurements. They don’t describe the production database, the cold reads that prompted the investigation or how long a person waited.",
  },
  {
    title: "What did we move to writes?",
    text: "The column costs storage and work on each write. I’d measure those costs before applying the same change to another filter.",
    visual: "Same rows ✓   Same total ✓\nNext check → write cost",
    notes:
      "Recap the three checks. Count the rows mounted in the browser. Read the query plan for the summary. Compare results with a separate calculation. The example measures one part of the trade-off. To test the rest, I’d replay imports with and without the extra column, compare storage and write time, then measure the whole screen. Open the benchmark below to try another invoice count or inspect the raw samples.",
  },
];

export const Route = createFileRoute("/talk")({
  validateSearch: z.object({
    slide: z.coerce
      .number()
      .int()
      .min(1)
      .max(slides.length)
      .optional()
      .catch(undefined),
  }),
  head: () => pageHead("/talk"),
  component: Talk,
});

function Talk() {
  const { slide = 1 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const current = slides[slide - 1];
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,select,textarea,[contenteditable]"))
      )
        return;
      const next =
        slide + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
      if (next !== slide && next > 0 && next <= slides.length) {
        e.preventDefault();
        void navigate({ search: { slide: next }, resetScroll: false });
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [slide, navigate]);
  return (
    <div className="study talk">
      <Link to="/journal">← Engineering journal</Link>
      <div className="deck">
        <div className="deck-meta">
          <span>~/talk · 5 min</span>
          <span>
            {slide} / {slides.length}
          </span>
        </div>
        <progress
          value={slide}
          max={slides.length}
          aria-label="Talk progress"
        />
        <div aria-live="polite" aria-atomic="true">
          <h1>{current.title}</h1>
          <p>{current.text}</p>
          {current.visual ? (
            <pre>{current.visual}</pre>
          ) : (
            <table>
              <caption>Synthetic data · PGlite · warm queries</caption>
              <thead>
                <tr>
                  <th scope="col">Rows</th>
                  <th scope="col">JSONB</th>
                  <th scope="col">Column</th>
                </tr>
              </thead>
              <tbody>
                {report.results.map((r) => (
                  <tr key={r.size}>
                    <th scope="row">{r.size.toLocaleString("en-US")}</th>
                    {r.medians.map((v, i) => (
                      <td key={i}>{v.toFixed(2)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="deck-controls">
          <button
            disabled={slide === 1}
            onClick={() =>
              navigate({ search: { slide: slide - 1 }, resetScroll: false })
            }
          >
            ← Back
          </button>
          <button
            className="primary"
            onClick={() =>
              navigate({
                search: { slide: slide === slides.length ? 1 : slide + 1 },
                resetScroll: false,
              })
            }
          >
            {slide === slides.length ? "Restart" : "Next →"}
          </button>
        </div>
        <details>
          <summary>Speaker notes</summary>
          <p>{current.notes}</p>
        </details>
      </div>
      <Link to="/projects/$slug" params={{ slug: "billing" }} hash="benchmark">
        Explore the benchmark and SQL →
      </Link>
    </div>
  );
}
