import * as d from "./data/mock";
import { loadRows } from "./store";

// Searches the saved lists of every section the user may open. Returns up to `limit` hits.
const SOURCES = [
  { path: "/requests", label: "Request", rows: d.requests, title: (r) => `${r.id} · ${r.title}`, sub: (r) => r.customer, to: (r) => `/requests/${r.id}` },
  { path: "/customers", label: "Customer", rows: d.customers, title: (r) => r.name, sub: (r) => r.email, to: () => "/customers" },
  { path: "/quotations", label: "Quotation", rows: d.quotations, title: (r) => `${r.id} · ${r.customer}`, sub: (r) => r.request, to: (r) => `/quotations/${r.id}` },
  { path: "/invoices", label: "Payment", rows: [], store: "/payments", title: (r) => `${r.id} · ${r.customer}`, sub: (r) => `${r.invoice} · $${r.amount}`, to: (r) => `/payments/${r.id}` },
  { path: "/orders", label: "Order", rows: d.orders, title: (r) => `${r.id} · ${r.item}`, sub: (r) => r.customer, to: (r) => `/orders/${r.id}` },
  { path: "/invoices", label: "Invoice", rows: d.invoices, title: (r) => `${r.id} · ${r.customer}`, sub: (r) => r.order, to: (r) => `/invoices/${r.id}` },
  { path: "/warehouse", label: "Warehouse", rows: d.warehouse, title: (r) => `${r.id} · ${r.item}`, sub: (r) => r.customer, to: (r) => `/warehouse/${r.id}` },
  { path: "/messages", label: "Message", rows: d.messages, title: (r) => `${r.id} · ${r.customer}`, sub: (r) => r.last, to: (r) => `/messages/${r.id}` },
  { path: "/shipments", label: "Shipment", rows: d.shipments, title: (r) => `${r.id} · ${r.route}`, sub: (r) => r.ref, to: (r) => `/shipments/${r.id}` },
];

export function searchAll(query, allowedPaths, limit = 8) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: any[] = [];
  for (const s of SOURCES) {
    if (!allowedPaths.includes(s.path)) continue;
    for (const r of loadRows(s.store || s.path, s.rows)) {
      if (JSON.stringify(Object.values(r)).toLowerCase().includes(q)) hits.push({ kind: s.label, title: s.title(r), sub: s.sub(r), to: s.to(r) });
      if (hits.length >= limit) return hits;
    }
  }
  return hits;
}
