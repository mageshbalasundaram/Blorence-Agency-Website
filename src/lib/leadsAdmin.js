export const STATUS_LABELS = {
  new: "New", contacted: "Contacted", qualified: "Qualified", closed: "Closed",
};

export function filterLeads(leads, search, status) {
  const query = search.trim().toLowerCase();
  return leads.filter((lead) =>
    (!status || lead.lead_status === status) &&
    [lead.name, lead.email, lead.phone_number, lead.brand_name, lead.message,
      ...(Array.isArray(lead.help_needed) ? lead.help_needed : [lead.help_needed])]
      .some((value) => String(value ?? "").toLowerCase().includes(query)),
  );
}

const csvFields = [
  ["Received", "created_at"], ["Status", "lead_status"], ["Name", "name"],
  ["Email", "email"], ["Phone", "phone_number"], ["Brand", "brand_name"],
  ["Services", "help_needed"], ["Budget", "investment"], ["Website", "brand_link"],
  ["Brand description", "brand_description"], ["Message", "message"],
];

function csvCell(value) {
  let text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  // Prevent spreadsheet formula execution when exporting visitor-supplied fields.
  if (/^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function leadsCsv(leads) {
  return [
    csvFields.map(([label]) => csvCell(label)).join(","),
    ...leads.map((lead) => csvFields.map(([, field]) => csvCell(lead[field])).join(",")),
  ].join("\r\n");
}
