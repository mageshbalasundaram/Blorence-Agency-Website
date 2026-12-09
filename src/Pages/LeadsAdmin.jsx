import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Helmet } from "react-helmet-async";
import { mysqlRequest, useMysqlLeads } from "../lib/mysqlLeads";
import { filterLeads, leadsCsv, STATUS_LABELS } from "../lib/leadsAdmin";

const columns = "id,created_at,lead_status,name,email,phone_number,brand_name,brand_description,brand_link,help_needed,investment,message";
const maxLeads = 2000;
let client;

function getClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return (client ??= createClient(url, key, {
    auth: { storageKey: "blorence-leads-auth", storage: window.sessionStorage, detectSessionInUrl: true },
  }));
}

function downloadCsv(rows) {
  const url = URL.createObjectURL(new Blob(["\ufeff", leadsCsv(rows)], {
    type: "text/csv;charset=utf-8",
  }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `blorence-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const fieldStyle = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2";
const buttonStyle = "rounded-lg border border-gray-300 bg-white px-3 py-2 disabled:opacity-50";

export default function LeadsAdmin() {
  const sb = useMysqlLeads ? null : getClient();
  const [session, setSession] = useState(undefined);
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailLink, setEmailLink] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [version, setVersion] = useState(0);
  const [limited, setLimited] = useState(false);
  const admin = useMysqlLeads ? session?.owner === true : session?.user?.app_metadata?.blorence_leads_admin === true;
  const ownerId = session?.user?.id;

  useEffect(() => {
    if (useMysqlLeads) {
      const controller = new AbortController();
      mysqlRequest("session", { signal: controller.signal })
        .then((data) => setSession(data.owner === true ? { owner: true } : null))
        .catch(() => {
          if (controller.signal.aborted) return;
          setSession(null);
          setMessage("Couldn’t check your session. Refresh to try again.");
        });
      return () => controller.abort();
    }
    if (!sb) return;
    const { data: { subscription } } = sb.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    setLeads([]);
    setLimited(false);
    if ((!sb && !useMysqlLeads) || !admin) return;
    const abort = new AbortController();
    setLoading(true);
    setMessage("");
    async function fetchLeads() {
      if (useMysqlLeads) {
        const data = await mysqlRequest("list", { signal: abort.signal });
        if (!abort.signal.aborted) {
          setLimited(data.limited === true);
          setLeads(data.rows);
        }
        return;
      }
      const out = [];
      for (let offset = 0; offset <= maxLeads; offset += 200) {
        const { data, error } = await sb.from("contact_enquiries")
          .select(columns)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(offset, offset + 199)
          .abortSignal(abort.signal);
        if (error) throw error;
        out.push(...data);
        if (data.length < 200 || out.length > maxLeads) break;
      }
      if (!abort.signal.aborted) {
        setLimited(out.length > maxLeads);
        setLeads(out.slice(0, maxLeads));
      }
    }
    fetchLeads().catch(() => {
      if (!abort.signal.aborted) setMessage("Couldn’t load enquiries. Check database access or try Refresh.");
    }).finally(() => {
      if (!abort.signal.aborted) setLoading(false);
    });
    return () => abort.abort();
  }, [admin, ownerId, sb, version]);

  async function signIn(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const credentials = new FormData(form);
    setBusy(true);
    setMessage("");
    setEmailLink(false);
    try {
      const data = {
        email: String(credentials.get("email")).trim(),
        password: String(credentials.get("password")),
      };
      if (useMysqlLeads) {
        if ((await mysqlRequest("login", { data })).owner !== true) throw new Error("Sign-in failed");
        setSession({ owner: true });
      } else {
        const { error } = await sb.auth.signInWithPassword(data);
        if (error) throw error;
      }
      form.reset();
    } catch (error) {
      setMessage(error.cause === 429 ? "Too many sign-in attempts. Try again in a few minutes."
        : error.cause === 503 ? "Sign-in is temporarily unavailable."
        : "Sign-in failed. Check your email and password.");
    } finally {
      setBusy(false);
    }
  }

  async function sendSignInLink(event) {
    const form = event.currentTarget.form;
    const input = form.elements.namedItem("email");
    if (!input.reportValidity()) return;
    setBusy(true);
    setMessage("");
    setEmailLink(false);
    try {
      const { error } = await sb.auth.signInWithOtp({
        email: input.value.trim(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/admin/leads`,
        },
      });
      if (error && ![400, 422].includes(error.status)) throw error;
      setEmailLink(true);
    } catch {
      setMessage("Couldn’t request a sign-in link. Wait a minute and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      if (useMysqlLeads) await mysqlRequest("logout", { data: { confirm: true } });
      else {
        const { error } = await sb.auth.signOut({ scope: "local" });
        if (error) throw error;
      }
      setLeads([]); setMessage(""); setEmailLink(false); setSession(null);
    } catch {
      setMessage("Couldn’t sign out. Try again before leaving a shared device.");
    }
  }

  async function changeStatus(id, next) {
    setSavingId(id);
    setMessage("");
    try {
      if (useMysqlLeads) {
        await mysqlRequest("status", { data: { id: String(id), status: next } });
      } else {
        const { error } = await sb.rpc("set_contact_enquiry_status", {
          p_lead_id: String(id),
          p_status: next,
        });
        if (error) throw error;
      }
      setLeads((rows) => rows.map((row) => row.id === id ? { ...row, lead_status: next } : row));
    } catch {
      setMessage("The status wasn’t saved. Try again.");
    } finally {
      setSavingId(null);
    }
  }

  const filtered = filterLeads(leads, search, status);
  return (
    <main className="min-h-screen bg-gray-50 px-5 pb-16 pt-32 text-gray-900">
      <Helmet><title>Private Leads | Blorence Design</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-5 text-3xl font-bold">Website enquiries</h1>
        {!session && emailLink && <p role="status" className="my-3 rounded-lg bg-blue-50 p-3">If your account is authorized, check your email for a sign-in link.</p>}
        {message && <p role="alert" className="my-3 rounded-lg bg-red-50 p-3 text-red-900">{message}</p>}
        {!sb && !useMysqlLeads ? <p>Leads access is not configured.</p> : session === undefined ? <p role="status">Checking sign-in…</p> : !session ? (
          <form onSubmit={signIn} className="max-w-sm space-y-4 rounded-xl bg-white p-5 shadow-sm">
            <p>Sign in with your authorized Blorence account.</p>
            <label className="block">Email<input className={fieldStyle} type="email" name="email" autoComplete="username" required /></label>
            <label className="block">Password<input className={fieldStyle} type="password" name="password" autoComplete="current-password" required /></label>
            <div className="flex flex-wrap gap-2"><button className={buttonStyle} disabled={busy}>Sign in</button>{!useMysqlLeads && <button type="button" className={buttonStyle} disabled={busy} onClick={sendSignInLink}>Email me a sign-in link</button>}</div>
          </form>
        ) : !admin ? (
          <div className="space-y-3"><p>This account does not have access to website enquiries.</p><button className={buttonStyle} onClick={signOut}>Sign out</button></div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-end gap-3">
              <label className="grow">Search<input type="search" className={fieldStyle} placeholder="Name, email, service or message" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
              <label>Status<select className={fieldStyle} value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <button className={buttonStyle} disabled={loading || savingId !== null} onClick={() => setVersion((v) => v + 1)}>Refresh</button>
              <button className={buttonStyle} disabled={!filtered.length || loading} onClick={() => downloadCsv(filtered)}>Export CSV</button>
              <button className={buttonStyle} onClick={signOut}>Sign out</button>
            </div>
            <p role="status" className="mb-4">{loading ? "Loading enquiries…" : `${filtered.length} of ${leads.length} enquiries${limited ? " (most recent 2,000)" : ""}`}</p>
            {!loading && filtered.map((lead) => (
              <article key={lead.id} className="mb-3 overflow-hidden rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 break-words"><h2 className="text-lg font-semibold">{lead.name}</h2><p>{lead.email}{lead.phone_number && ` · ${lead.phone_number}`}</p></div>
                  <label className="shrink-0">Status<select className={fieldStyle} value={lead.lead_status} disabled={savingId !== null} onChange={(event) => changeStatus(lead.id, event.target.value)}>{Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
                </div>
                <p className="mb-2 text-sm text-gray-600">{lead.created_at && new Date(lead.created_at).toLocaleString()}</p>
                <details>
                  <summary className="cursor-pointer font-medium">Enquiry details</summary>
                  <dl className="mt-2 space-y-2 break-words">
                    {[
                      ["Company", lead.brand_name], ["Website", lead.brand_link], ["Services", Array.isArray(lead.help_needed) ? lead.help_needed.join(", ") : lead.help_needed],
                      ["Budget", lead.investment], ["Brand description", lead.brand_description], ["Message", lead.message],
                    ].filter(([, value]) => Boolean(value)).map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="whitespace-pre-wrap">{value}</dd></div>)}
                  </dl>
                </details>
              </article>
            ))}
            {!loading && !filtered.length && !message && <p>No matching enquiries.</p>}
          </>
        )}
      </div>
    </main>
  );
}
