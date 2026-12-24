import test from "node:test";
import assert from "node:assert/strict";
import { conversionEvents, eligibleConversionPage, trackConversion, contactLinkEvent, installContactConversionTracking } from "../src/lib/conversionTracking.js";

test("contact links use only explicit communication protocols and genuine WhatsApp hosts", () => {
  assert.equal(contactLinkEvent("tel:+919000000000"), "phone_click");
  assert.equal(contactLinkEvent("mailto:person@example.invalid"), "email_click");
  assert.equal(contactLinkEvent("https://api.whatsapp.com/send?phone=123"), "whatsapp_click");
  assert.equal(contactLinkEvent("https://wa.me/123"), "whatsapp_click");
  assert.equal(contactLinkEvent("https://wa.me.evil.invalid/123"), null);
  assert.equal(contactLinkEvent("/contact"), null);
});
test("all conversion payloads contain only an approved event name", () => {
  const browser = {location: {pathname: "/contact", search: "", hash: ""}, dataLayer: []};
  for(const event of conversionEvents) assert.equal(trackConversion(event, browser), true);
  assert.deepEqual(browser.dataLayer, conversionEvents.map(event => ({event})));
  assert.equal(trackConversion("form_submit", browser), false);
  assert.equal(trackConversion("private@example.invalid", browser), false);
});
test("private, career, missing and personal-query pages are excluded", () => {
  for (const pathname of ["/admin/leads", "/career", "/privacy&policy", "/T&C", "/missing"]) {
    assert.equal(eligibleConversionPage({pathname, search:"",hash:""}), false);
  }
  assert.equal(eligibleConversionPage({pathname:"/contact",search:"?email=private%40example.invalid"}),false);
  assert.equal(eligibleConversionPage({pathname:"/contact",search:"?utm_source=linkedin",hash:""}),true);
  assert.equal(eligibleConversionPage({pathname:"/contact",search:"?utm_source=private%40example.invalid"}),false);
});
test("analytics failure never interrupts contact action", () => {
  const browser = {location: {pathname:"/contact"}, dataLayer:{push(){throw new Error("blocked")}}};
  assert.equal(trackConversion("generate_lead",browser),false);
  assert.doesNotThrow(()=>installContactConversionTracking(null)());
});
