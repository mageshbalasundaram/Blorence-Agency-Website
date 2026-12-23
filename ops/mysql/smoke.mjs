import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = new URL(process.env.LEADS_TEST_ORIGIN);
assert(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Synthetic smoke tests are loopback-only");
const owner = { email: "owner@example.test", password: "fixture-not-a-real-password" };

async function api(action, { data, cookie, origin = base.origin } = {}) {
  const url = new URL("/api/leads.php", base);
  url.searchParams.set("action", action);
  const response = await fetch(url, {
    method: data ? "POST" : "GET",
    headers: {
      ...(data ? { "Content-Type": "application/json", Origin: origin } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  assert.match(response.headers.get("cache-control"), /no-store/);
  return { status: response.status, body: await response.json(), cookie: response.headers.get("set-cookie") };
}

assert.equal((await api("list")).status, 401);
assert.equal((await api("status", { data: { id: randomUUID(), status: "closed" } })).status, 401);
assert.equal((await api("login", { data: { ...owner, email: "visitor@example.test" } })).status, 401);
assert.equal((await api("login", { data: owner, origin: "https://example.test" })).status, 403);
assert.equal((await api("submit", { data: { name: "incomplete" } })).status, 422);

const data = {
  submission_key: randomUUID(), name: "Synthetic QA", email: "test@example.test",
  phone_number: "9000000000", help_needed: ["Website"], investment: "QA",
  brand_name: "QA", brand_description: "", brand_link: "", message: "Test line 1\nTest line 2",
};
assert.deepEqual((await api("submit", { data })).body, { saved: true, duplicate: false });
assert.deepEqual((await api("submit", { data })).body, { saved: true, duplicate: true });
const globalBudget = "Not sure / discuss in another currency";
const international = {...data, submission_key: randomUUID(), name:"International QA", phone_number:"+44 (7700) 900123", investment:globalBudget};
const noPhone = {...data, submission_key:randomUUID(), name:"Email only QA", phone_number:"", investment:globalBudget};
const omittedPhone = {...data, submission_key:randomUUID(), name:"Omitted phone QA", investment:globalBudget};
delete omittedPhone.phone_number;
assert.deepEqual((await api("submit", {data:international})).body, {saved:true,duplicate:false});
assert.deepEqual((await api("submit", {data:{...international, phone_number:"+447700900123"}})).body, {saved:true,duplicate:true});
assert.deepEqual((await api("submit", {data:noPhone})).body, {saved:true,duplicate:false});
assert.deepEqual((await api("submit", {data:omittedPhone})).body, {saved:true,duplicate:false});
for (const phone_number of ["+0123456789", "+1234567890123456", "+91 123456789", "--", "invalid", []]) {
  assert.equal((await api("submit", {data:{...data, submission_key:randomUUID(), phone_number}})).status,422);
}


const login = await api("login", { data: owner });
assert.equal(login.status, 200);
assert.equal(login.body.owner, true);
for (const flag of ["secure", "httponly", "samesite=strict"]) {
  assert.ok(login.cookie.toLowerCase().includes(flag));
}
const cookie = login.cookie.split(";")[0];
const { body } = await api("list", { cookie });
const matched = body.rows.filter((row) => row.name === "Synthetic QA");
assert.equal(matched.length, 1);
const row = matched[0];
assert.equal(row.lead_status, "new");
assert.equal(row.phone_number,"9000000000");
for (const [name,phone] of [["International QA","+447700900123"],["Email only QA",""],["Omitted phone QA",""]]) {
  const found = body.rows.filter(r=>r.name===name);
  assert.equal(found.length,1);
  assert.equal(found[0].phone_number,phone);
  assert.equal(found[0].investment,globalBudget);
}
assert.equal(row.message, data.message);
assert.deepEqual(row.help_needed, ["Website"]);
assert.match(row.created_at, /Z$/);
const historical = body.rows.find((lead) => lead.id === "00000000-0000-4000-a000-000000000001");
assert.equal(historical.lead_status, "qualified");
assert.equal(historical.created_at, "2026-12-08T07:00:00.123456Z");
assert.equal(historical.message, "Tamil தமிழ், quoted\nsecond line");
assert.equal((await api("status", { cookie, data: { id: row.id, status: "closed" } })).status, 200);
assert.equal((await api("list", { cookie })).body.rows.find((lead) => lead.id === row.id).lead_status, "closed");
assert.equal((await api("logout", { cookie, data: { confirm: true } })).status, 200);
assert.equal((await api("list", { cookie })).status, 401);
console.log("PHP + MariaDB smoke passed: verified private reads, invalid-origin rejection, local/international/optional-phone insert and dedupe, invalid-phone rejection, historical data, status and logout");
