export const useMysqlLeads = import.meta.env?.VITE_LEADS_BACKEND === "mysql";

export function mysqlRequest(action, { data, signal, fetcher = globalThis.fetch } = {}) {
  return fetcher("/api/leads.php?action=" + encodeURIComponent(action), {
    method: data === undefined ? "GET" : "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: data === undefined ? { Accept: "application/json" } : {
      Accept: "application/json", "Content-Type": "application/json",
    },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal,
  }).then(async (response) => {
    if (!response.ok || !response.headers.get("content-type")?.startsWith("application/json")) {
      throw new Error("Leads API request failed", { cause: response.status });
    }
    return response.json();
  });
}
