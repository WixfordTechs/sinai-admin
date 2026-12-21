import * as d from "./data/mock.js";
import { loadRows, saveRows } from "./store.js";

// Cross-section actions. Each one reads and writes the saved lists directly, so every page stays in sync.
const today = () => new Date().toISOString().slice(0, 10);
const nextId = (rows, prefix, start) => prefix + Math.max(start, ...rows.map((r) => Number(String(r.id).replace(prefix, "")) + 1).filter(Number.isFinite));

// Quotation approved -> create the order (once) and mark the request "Converted to Order".
export function approveQuotation(q) {
  const orders = loadRows("/orders", d.orders);
  const existing = orders.find((o) => o.quotation === q.id);
  if (existing) return { order: existing, created: false };

  const requests = loadRows("/requests", d.requests);
  const req = requests.find((r) => r.id === q.request);
  const order = {
    id: nextId(orders, "ORD-", 502), customer: q.customer || req?.customer || "-", item: req?.title || q.request || "-",
    source: req?.type === "Vehicle" ? "Dealership / auction" : req?.type === "Parts" || req?.type === "Product" ? "Sinai CargoWave sourcing" : "Freight booking",
    // Internal sourcing data travels with the order for staff. It is never part of the customer's view.
    supplier: q.supplier || "", supplierLink: q.supplierLink || "", purchaseCost: q.purchaseCost ?? "", margin: q.margin ?? "",
    total: Number(q.total), quotation: q.id, invoice: "", stage: "Order confirmed", created: today(), assignee: req?.assignee || "Unassigned", status: "Active",
  };
  saveRows("/orders", [order, ...orders]);
  if (req) {
    saveRows("/requests", requests.map((r) => (r.id === req.id
      ? { ...r, status: "Converted to Order", history: [...(r.history || []), { status: "Converted to Order", when: "just now", by: `System (${q.id} approved)` }] }
      : r)));
  }
  return { order, created: true };
}

// Order -> invoice for the full order value, due in 14 days.
export function createInvoice(order) {
  const invoices = loadRows("/invoices", d.invoices);
  const due = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  const inv = { id: nextId(invoices, "INV-", 3102), order: order.id, customer: order.customer, amount: Number(order.total), paid: 0, issued: today(), due, status: "Unpaid" };
  saveRows("/invoices", [inv, ...invoices]);
  saveRows("/orders", loadRows("/orders", d.orders).map((o) => (o.id === order.id ? { ...o, invoice: inv.id } : o)));
  return inv;
}

// Record a payment: updates paid amount and status, and keeps a payment log.
export function recordPayment(invoice, amount, method, by, ref = "") {
  const amt = Number(amount);
  const invoices = loadRows("/invoices", d.invoices);
  const paid = Math.min(Number(invoice.amount), Number(invoice.paid) + amt);
  const status = paid >= Number(invoice.amount) ? "Paid" : "Partial";
  const stamp = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  saveRows("/invoices", invoices.map((i) => (i.id === invoice.id ? { ...i, paid, status, log: [...(i.log || []), { text: `Payment of $${amt.toLocaleString("en-US")} recorded (${method})`, when: stamp, by }] } : i)));
  const payments = loadRows("/payments", []);
  saveRows("/payments", [{ id: nextId(payments, "PAY-", 7001), invoice: invoice.id, customer: invoice.customer, amount: amt, method, ref, date: today(), by }, ...payments]);
  return { paid, status };
}
