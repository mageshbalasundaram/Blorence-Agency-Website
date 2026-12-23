import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhone, submitContact, validateContact } from "../src/lib/contactEnquiry.js";

const data = {
  name: " Website Test ", email: " qa@example.com ", phoneNumber: "+91 98765 43210",
  brandName: "", brandDescription: "", brandLink: "", message: " QA only ",
  investment: "INR 10K - 50K", helpNeeded: ["Website", "Branding"],
};

test("accepts Indian local and country-code phone formats", () => {
  for (const phone of ["9876543210", "+91 98765 43210", "91-9876543210", "09876543210"]) {
    assert.equal(normalizePhone(phone), "9876543210");
  }
  assert.equal(normalizePhone("abc9876543210"), null);
  assert.equal(normalizePhone("123456789"), null);
  assert.deepEqual(validateContact(data), {});
});

test("saves all fields before emailing the template", async () => {
  const calls = [];
  const result = await submitContact(data, {
    save: async (record) => calls.push(["save", record]),
    notify: async (params) => calls.push(["notify", params]),
  });
  assert.equal(result.notified, true);
  assert.deepEqual(calls.map(([action]) => action), ["save", "notify"]);
  assert.deepEqual(calls[0][1], {
    name: "Website Test", email: "qa@example.com", phone_number: "9876543210",
    help_needed: ["Website", "Branding"], investment: "INR 10K - 50K", brand_name: "",
    brand_description: "", brand_link: "", message: "QA only",
  });
  assert.equal(calls[1][1].helpNeeded, "Website, Branding");
  assert.equal(calls[1][1].phoneNumber, "9876543210");
});

test("a failed database save does not trigger a notification", async () => {
  let sent = false;
  await assert.rejects(submitContact(data, {
    save: async () => { throw new Error("database unavailable"); },
    notify: async () => { sent = true; },
  }), /database unavailable/);
  assert.equal(sent, false);
});

test("a failed email does not turn a saved lead into a failure", async () => {
  let saves = 0;
  const result = await submitContact(data, {
    save: async () => { saves++; },
    notify: async () => { throw new Error("mail unavailable"); },
  });
  assert.equal(saves, 1);
  assert.equal(result.notified, false);
});

test("optional and international phones normalize consistently without changing Indian format", () => {
  for (const value of ["", " ", "\u00a0"]) assert.equal(normalizePhone(value), "");
  assert.equal(normalizePhone("+44 (7700) 900123"), "+447700900123");
  assert.equal(normalizePhone("+1 202-555-0142"), "+12025550142");
  assert.equal(normalizePhone("+123456789012345"), "+123456789012345");
  for (const bad of ["+0123456789", "+1234567890123456", "+123456", "+91 123456789", "12345678901", "--", "+44 abc123456", null]) {
    assert.equal(normalizePhone(bad), null, String(bad));
  }
  assert.equal(validateContact({...data, phoneNumber:""}).phoneNumber, undefined);
  assert.equal(validateContact({...data, phoneNumber:"+44 7700 900123"}).phoneNumber, undefined);
  assert.ok(validateContact({...data, phoneNumber:"invalid"}).phoneNumber);
  assert.ok(validateContact({...data, phoneNumber:"", email:""}).email);
});
test("international budget and formatted phone survive save and notification, including blank phone", async () => {
  const budget = "Not sure / discuss in another currency";
  for (const [phone,stored,alert] of [["", "", "Not provided"], ["+44 (7700) 900123", "+447700900123", "+447700900123"]]) {
    let record, params;
    const result = await submitContact({...data, phoneNumber:phone, investment:budget}, {
      save: async value => { record = value; },
      notify: async value => { params = value; },
    });
    assert.equal(result.notified, true);
    assert.equal(record.phone_number, stored);
    assert.equal(params.phoneNumber, alert);
    assert.equal(record.investment, budget);
    assert.equal(params.investment, budget);
  }
});
test("invalid optional phone never reaches a database or notifier", async () => {
  let calls = 0;
  await assert.rejects(submitContact({...data, phoneNumber:"+00"}, {
    save: async () => { calls++; }, notify: async () => { calls++; },
  }), /Invalid enquiry/);
  assert.equal(calls, 0);
});
