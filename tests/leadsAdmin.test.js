import assert from "node:assert/strict";
import test from "node:test";
import { filterLeads, leadsCsv } from "../src/lib/leadsAdmin.js";

test("search and status compose without changing source data", () => {
  const a = { name: "School A", help_needed: ["Web design"], lead_status: "new" };
  const b = { name: "School B", email: "web@example.com", lead_status: "contacted" };
  assert.deepEqual(filterLeads([a, b], "  WEB ", "new"), [a]);
  assert.deepEqual(filterLeads([a, b], "", "contacted"), [b]);
});

test("CSV quotes commas and quotes, and neutralizes spreadsheet formulas", () => {
  const result = leadsCsv([{ name: "School, \"A\"", message: "  =SUM(1,2)", brand_name: "\t=1+1", help_needed: ["Website", "Branding"] }]);
  assert.match(result, /"School, ""A"""/);
  assert.match(result, /"'  =SUM\(1,2\)"/);
  assert.match(result, /"'\t=1\+1"/);
  assert.match(result, /"Website, Branding"/);
});
