import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { pages } from "../seo";
import "./privacy-choice.css";

const KEY = "blorence_clarity_consent";
const EVENT = "blorence_clarity_consent_granted";
function readChoice() {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}
function stopRecording() {
  if (!window.__blorenceClarityLoaded) return;
  try { window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }); } catch { /* reload still prevents future recording */ }
  window.location.reload();
}
export default function PrivacyChoice() {
  const { pathname } = useLocation();
  const eligible = !!pages[pathname] && pathname !== "/contact";
  const [choice, setChoice] = useState(readChoice);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!eligible) { stopRecording(); return; }
    if (choice === "granted" && !window.__blorenceClarityRequested) {
      window.__blorenceClarityRequested = true;
      (window.dataLayer = window.dataLayer || []).push({event: EVENT});
    }
  }, [choice, eligible]);
  useEffect(() => {
    const open = () => setOpened(true);
    const storage = event => {
      if (event.key !== KEY && event.key !== null) return;
      const next = readChoice();
      setChoice(next);
      if (next !== "granted") stopRecording();
    };
    window.addEventListener("blorence:privacy-settings", open);
    window.addEventListener("storage", storage);
    return () => { window.removeEventListener("blorence:privacy-settings", open); window.removeEventListener("storage", storage); };
  }, []);

  function save(value) {
    try { window.localStorage.setItem(KEY, value); } catch { setError(true); return; }
    setChoice(value); setOpened(false); setError(false);
    if (value !== "granted") stopRecording();
  }
  if (!eligible || (choice && !opened)) return null;
  return (
    <aside className="bd-privacy-choice" aria-label="Optional session analytics" role="region" data-clarity-mask="true">
      <strong>Help us improve your experience</strong>
      <p>Allow optional Microsoft Clarity heatmaps and masked session recordings? Advertising data is off. See our <a href="/privacy&policy">privacy notice</a>.</p>
      {error && <p role="status">Your browser could not save the choice. Session recording remains off unless previously enabled.</p>}
      <div className="bd-privacy-choice-actions">
        <button type="button" onClick={() => save("denied")}>No thanks</button>
        <button type="button" onClick={() => save("granted")}>Allow session analytics</button>
      </div>
    </aside>
  );
}
