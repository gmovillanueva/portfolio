import { useState } from "react";
import report from "./billing-results.json";
import { github } from "./content";
const labels = ["JSONB extraction", "Stored column"];
const format = (n: number) => n.toLocaleString("en-US");
export function Benchmark() {
  const [index, select] = useState(report.results.length - 1);
  const row = report.results[index];
  return (
    <section id="benchmark" className="benchmark">
      <em>PostgreSQL · Synthetic benchmark</em>
      <h2>What does extracting one field cost?</h2>
      <p>
        Both queries scan the same unindexed table and total invoices for one
        region. The first reads the region from JSONB. The second reads a column
        PostgreSQL computes on write.
      </p>
      <div role="group" aria-label="Invoice count">
        {report.results.map((r, i) => (
          <button
            key={r.size}
            onClick={() => select(i)}
            aria-pressed={index === i}
          >
            {format(r.size)} rows
          </button>
        ))}
      </div>
      <div className="measurements" aria-live="polite">
        <strong>Median execution time · {format(row.size)} invoices</strong>
        {row.medians.map((ms, i) => (
          <div key={i}>
            <div className="timing">
              {labels[i]}
              <b>{ms.toFixed(2)} ms</b>
            </div>
            <div className="track">
              <div
                style={{ width: (100 * ms) / Math.max(...row.medians) + "%" }}
              />
            </div>
          </div>
        ))}
        <p>
          ✓ Both queries matched the reference
          <br />
          {format(row.matches)} invoices ·{" "}
          {(row.cents / 100).toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          })}
        </p>
      </div>
      <p>
        Recorded locally with PGlite (PostgreSQL {report.postgres} in
        WebAssembly). This measures a warm query on generated data. It excludes
        migration and write costs, network latency and rendering. Production
        performance will differ.
      </p>
      <details>
        <summary>SQL, raw samples and reproduction steps</summary>
        <p>
          Each query gets {report.warmups} warmups and {report.pairs} measured
          runs in alternating order. EXPLAIN ANALYZE reports execution time with
          per-node timing off. A separate calculation checks the count and sum
          in cents.
        </p>
        {report.sql.map((sql, i) => (
          <div key={i}>
            <strong>{labels[i]}</strong>
            <pre>{sql}</pre>
            <p>Samples (ms) · {row.samples[i].join(", ")}</p>
          </div>
        ))}
        <p>
          From the <a href={github + "/portfolio"}>portfolio repository</a>, use
          Node 24 and run
        </p>
        <pre>npm ci{"\n"}npm run benchmark</pre>
        <p>
          Recorded with Node {report.node} on {report.platform} {report.arch}.
          Expect timings to vary by machine and load.
        </p>
        <a href={github + "/portfolio/blob/main/scripts/benchmark.mjs"}>
          View the benchmark script ↗
        </a>
      </details>
    </section>
  );
}
