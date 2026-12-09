import test from "node:test";
import assert from "node:assert/strict";
import { mysqlRequest, useMysqlLeads } from "../src/lib/mysqlLeads.js";

test("MySQL is off unless the deployment explicitly selects it", () => {
  assert.equal(useMysqlLeads, false);
});

test("MySQL API stays same-origin and posts JSON", async () => {
  const signal = new AbortController().signal;
  const result = await mysqlRequest("submit", {
    data: { submission_key: "test" }, signal,
    fetcher: async (path, options) => {
      assert.equal(path, "/api/leads.php?action=submit");
      assert.equal(options.method, "POST");
      assert.equal(options.credentials, "same-origin");
      assert.equal(options.signal, signal);
      assert.equal(options.headers["Content-Type"], "application/json");
      assert.deepEqual(JSON.parse(options.body), { submission_key: "test" });
      return Response.json({ saved: true }, { status: 201 });
    },
  });
  assert.equal(result.saved, true);
});

test("an SPA rewrite or outage cannot be reported as a saved lead", async () => {
  await assert.rejects(mysqlRequest("submit", {
    data: {}, fetcher: async () => new Response("<html>SPA fallback</html>"),
  }));
  await assert.rejects(mysqlRequest("submit", {
    data: {}, fetcher: async () => Response.json({ error: "unavailable" }, { status: 503 }),
  }), { cause: 503 });
});
