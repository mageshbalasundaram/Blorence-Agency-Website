import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { pages } from "../seo";
import "./privacy-choice.css";

const CLARITY_KEY = "blorence_clarity_consent";
const MARKETING_KEY = "blorence_marketing_consent";
const MARKETING_PARAMS = /^(utm_(source|medium|campaign|content|term|id)|fbclid|li_fat_id)$/i;
function readChoice(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function safeMarketingUrl(search, hash) {
  return [...new URLSearchParams(search)].every(([key,value]) =>
    MARKETING_PARAMS.test(key) && value.length <= 240 && /^[\w .~+-]*$/.test(value)
  ) && (!hash || /^#[\w-]+$/.test(hash));
}
function stopTracking(clarity, marketing) {
  let reload = false;
  if (clarity && window.__blorenceClarityLoaded) {
    try { window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }); } catch {}
    reload = true;
  }
  if (marketing && window.__blorenceMarketingLoaded) {
    try { window.fbq?.("consent", "revoke"); } catch {}
    reload = true;
  }
  if (reload) window.location.reload();
}

export default function PrivacyChoice() {
  const { pathname, search, hash } = useLocation();
  const eligible = !!pages[pathname] && pathname !== "/contact";
  const marketingEligible = eligible && !["/career","/privacy&policy","/T&C"].includes(pathname) && safeMarketingUrl(search,hash);
  const [choice, setChoice] = useState(() => readChoice(CLARITY_KEY));
  const [marketing, setMarketing] = useState(() => readChoice(MARKETING_KEY));
  const [wantClarity, setWantClarity] = useState(() => readChoice(CLARITY_KEY) === "granted");
  const [wantMarketing, setWantMarketing] = useState(() => readChoice(MARKETING_KEY) === "granted");
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    stopTracking(!eligible || choice !== "granted", !marketingEligible || marketing !== "granted");
    if (eligible && choice === "granted" && !window.__blorenceClarityRequested) {
      window.__blorenceClarityRequested = true;
      (window.dataLayer = window.dataLayer || []).push({event: "blorence_clarity_consent_granted"});
    }
    if (marketingEligible && marketing === "granted" && window.__blorenceMarketingPath !== pathname) {
      window.__blorenceMarketingPath = pathname;
      (window.dataLayer = window.dataLayer || []).push({event: "blorence_marketing_consent_granted"});
    }
  }, [choice, marketing, eligible, marketingEligible, pathname]);
  useEffect(() => {
    const open = () => {
      setWantClarity(readChoice(CLARITY_KEY) === "granted");
      setWantMarketing(readChoice(MARKETING_KEY) === "granted");
      setOpened(true);
    };
    const storage = event => {
      if (![CLARITY_KEY, MARKETING_KEY, null].includes(event.key)) return;
      const next = readChoice(CLARITY_KEY), nextMarketing = readChoice(MARKETING_KEY);
      setChoice(next); setMarketing(nextMarketing);
      setWantClarity(next === "granted"); setWantMarketing(nextMarketing === "granted");
      stopTracking(next !== "granted", nextMarketing !== "granted");
    };
    window.addEventListener("blorence:privacy-settings", open);
    window.addEventListener("storage", storage);
    return () => { window.removeEventListener("blorence:privacy-settings", open); window.removeEventListener("storage", storage); };
  }, []);

  function save(allowClarity, allowMarketing) {
    const next = allowClarity ? "granted" : "denied", nextMarketing = allowMarketing ? "granted" : "denied";
    try {
      window.localStorage.setItem(CLARITY_KEY, next);
      window.localStorage.setItem(MARKETING_KEY, nextMarketing);
    } catch { setError(true); return; }
    setChoice(next); setMarketing(nextMarketing); setOpened(false); setError(false);
    setWantClarity(allowClarity); setWantMarketing(allowMarketing);
    stopTracking(!allowClarity, !allowMarketing);
  }
  if (!eligible || (choice && marketing && !opened)) return null;
  return (
    <aside className="bd-privacy-choice" aria-label="Optional tracking preferences" role="region" data-clarity-mask="true">
      <strong>Choose your privacy preferences</strong>
      <p>Optional tracking is off unless you allow it. See our <a href="/privacy&policy">privacy notice</a>.</p>
      <label className="bd-privacy-opt"><input type="checkbox" checked={wantClarity} onChange={e => setWantClarity(e.target.checked)} /> <span><b>Session analytics</b><small>Microsoft Clarity heatmaps and masked recordings.</small></span></label>
      <label className="bd-privacy-opt"><input type="checkbox" checked={wantMarketing} onChange={e => setWantMarketing(e.target.checked)} /> <span><b>Advertising measurement</b><small>Meta Pixel measures visits to public pages.</small></span></label>
      {error && <p role="status">Your browser could not save the choice. Please update your browser’s privacy settings if needed.</p>}
      <div className="bd-privacy-choice-actions">
        <button type="button" onClick={() => save(false,false)}>No thanks</button>
        <button type="button" onClick={() => save(wantClarity,wantMarketing)}>Save choices</button>
      </div>
    </aside>
  );
}
