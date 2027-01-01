// One isolated WebAssembly PostgreSQL instance. No network or application data.
import { PGlite } from "@electric-sql/pglite";
import { strict as assert } from "node:assert";
import { writeFile } from "node:fs/promises";

const db = new PGlite();
const query = (
  field,
) => `SELECT count(*)::int AS matches, sum(cents)::int AS cents
FROM invoices WHERE ${field} = 'west'`;
const sql = [query("document ->> 'region'"), query("region")];
const warmups = 2,
  pairs = 10;
async function measure(statement) {
  const { rows } = await db.query(
    "EXPLAIN (ANALYZE, TIMING OFF, FORMAT JSON) " + statement,
  );
  return rows[0]["QUERY PLAN"][0]["Execution Time"];
}
async function run(size) {
  await db.exec(`DROP TABLE IF EXISTS invoices;
 CREATE TEMP TABLE invoices (
   cents integer NOT NULL,
   document jsonb NOT NULL,
   region text GENERATED ALWAYS AS (document ->> 'region') STORED
 );
 INSERT INTO invoices(cents, document)
 SELECT 100 + (i * 73) % 25000,
 jsonb_build_object('region', (ARRAY['west','east','north','south'])[1 + i % 4],
 'invoice', i, 'memo', repeat(md5(i::text), 8))
 FROM generate_series(1,${size}) AS i;
 ANALYZE invoices;`);
  const expected = { matches: size / 4, cents: 0 };
  for (let i = 4; i <= size; i += 4) expected.cents += 100 + ((i * 73) % 25000);
  for (const statement of sql)
    assert.deepEqual((await db.query(statement)).rows, [expected]);
  const samples = [[], []];
  for (let i = 0; i < warmups + pairs; i++) {
    for (const j of i % 2 ? [1, 0] : [0, 1]) {
      const ms = await measure(sql[j]);
      assert.ok(Number.isFinite(ms) && ms > 0);
      if (i >= warmups) samples[j].push(ms);
    }
  }
  const medians = samples.map((times) => {
    const sorted = [...times].sort((a, b) => a - b);
    return Number(((sorted[pairs / 2 - 1] + sorted[pairs / 2]) / 2).toFixed(3));
  });
  return { size, ...expected, medians, samples };
}

try {
  const postgres = (await db.query("SHOW server_version")).rows[0]
    .server_version;
  const results = [];
  for (const size of [10000, 50000, 100000]) {
    const result = await run(size);
    results.push(result);
    console.log(
      size,
      "rows · verified",
      result.matches,
      "matches and",
      result.cents,
      "cents · JSONB / stored median ms",
      result.medians,
    );
  }
  const report = {
    postgres,
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    warmups,
    pairs,
    sql,
    results,
  };
  if (process.argv.includes("--write"))
    await writeFile(
      new URL("../src/billing-results.json", import.meta.url),
      JSON.stringify(report, null, 2) + "\n",
    );
} finally {
  await db.close();
}
