import * as d from "./data/mock.js";
import { daysSince, getSettings, loadRows, storageFee } from "./store.js";

// Top-of-page summary cards for each list section. Each returns [{label, value, sub, icon, tone}].
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const sum = (rows, f) => rows.reduce((s, r) => s + Number(f(r) || 0), 0);
const kg = (w) => parseFloat(String(w || "0").replace(/,/g, "")) || 0;
const today = () => new Date().toISOString().slice(0, 10);
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

export const summaries = {
  "/requests": (rows) => {
    const open = rows.filter((r) => r.status !== "Converted to Order");
    return [
      { label: "Total requests", value: rows.length, sub: `${rows.filter((r) => r.type === "Vehicle").length} vehicle, ${rows.filter((r) => r.type === "Parts").length} parts, ${rows.filter((r) => r.type === "Shipping").length} shipping`, icon: "inbox", tone: "blue" },
      { label: "Awaiting review", value: rows.filter((r) => r.status === "New" || r.status === "Under Review").length, sub: `${rows.filter((r) => r.status === "New").length} brand new`, icon: "clock", tone: "orange" },
      { label: "Need customer info", value: rows.filter((r) => r.status === "Information Required").length, sub: "waiting for the customer", icon: "alert", tone: "red" },
      { label: "Open budget value", value: usd(sum(open, (r) => r.budget)), sub: `${open.filter((r) => r.priority === "High").length} high priority open`, icon: "money", tone: "teal" },
    ];
  },
  "/quotations": (rows) => [
    { label: "Total quoted", value: usd(sum(rows, (r) => r.total)), sub: `${rows.length} quotations`, icon: "doc", tone: "blue" },
    { label: "Awaiting reply", value: rows.filter((r) => r.status === "Sent").length, sub: usd(sum(rows.filter((r) => r.status === "Sent"), (r) => r.total)), icon: "clock", tone: "orange" },
    { label: "Approved", value: rows.filter((r) => r.status === "Approved").length, sub: usd(sum(rows.filter((r) => r.status === "Approved"), (r) => r.total)), icon: "check", tone: "green" },
    { label: "Expired or draft", value: rows.filter((r) => r.status === "Expired" || r.status === "Draft").length, sub: `${rows.filter((r) => r.status === "Expired").length} expired`, icon: "alert", tone: "red" },
  ],
  "/orders": (rows) => {
    const inv = loadRows("/invoices", d.invoices);
    const owed = sum(rows.map((o) => inv.find((i) => i.id === o.invoice)).filter(Boolean), (i) => i.amount - i.paid);
    return [
      { label: "Active orders", value: rows.length, sub: `${rows.filter((o) => o.stage === "Exported").length} exported`, icon: "box", tone: "blue" },
      { label: "Order value", value: usd(sum(rows, (o) => o.total)), sub: `avg ${usd(rows.length ? sum(rows, (o) => o.total) / rows.length : 0)}`, icon: "money", tone: "teal" },
      { label: "Awaiting payment", value: usd(owed), sub: `${rows.filter((o) => !o.invoice).length} order(s) without an invoice`, icon: "clock", tone: "orange" },
      { label: "At warehouse or later", value: rows.filter((o) => d.purchaseStages.indexOf(o.stage) >= 4).length, sub: "ready to ship", icon: "warehouse", tone: "navy" },
    ];
  },
  "/invoices": (rows) => {
    const overdue = rows.filter((r) => r.status === "Overdue");
    const rate = getSettings().rate;
    return [
      { label: "Invoiced", value: usd(sum(rows, (r) => r.amount)), sub: `${rows.length} invoices`, icon: "doc", tone: "blue" },
      { label: "Collected", value: usd(sum(rows, (r) => r.paid)), sub: `${Math.round((sum(rows, (r) => r.paid) / (sum(rows, (r) => r.amount) || 1)) * 100)}% of invoiced`, icon: "check", tone: "green" },
      { label: "Outstanding", value: usd(sum(rows, (r) => r.amount - r.paid)), sub: `GH₵${Math.round(sum(rows, (r) => r.amount - r.paid) * rate).toLocaleString("en-US")}`, icon: "money", tone: "orange" },
      { label: "Overdue", value: usd(sum(overdue, (r) => r.amount - r.paid)), sub: `${overdue.length} invoice(s)`, icon: "alert", tone: "red" },
    ];
  },
  "/warehouse": (rows) => {
    const inStock = rows.filter((r) => r.status === "In stock");
    const left = (r) => Number(r.free || 30) - daysSince(r.received);
    const past = inStock.filter((r) => left(r) < 0).length;
    const soon = inStock.filter((r) => left(r) >= 0 && left(r) < 7).length;
    return [
      { label: "Items in stock", value: inStock.length, sub: `${rows.length - inStock.length} shipped`, icon: "warehouse", tone: "blue" },
      { label: "Total weight in stock", value: sum(inStock, (r) => kg(r.weight)).toLocaleString("en-US") + " kg", sub: `${inStock.reduce((s, r) => s + (Number(r.photos) || 0), 0)} photos on file`, icon: "scale", tone: "navy" },
      { label: "Vehicles in yard", value: inStock.filter((r) => r.category === "Vehicle").length, sub: `${inStock.filter((r) => r.category === "Part").length} parts, ${inStock.filter((r) => r.category === "Cargo").length} cargo`, icon: "truck", tone: "teal" },
      { label: "Free storage ending", value: soon + past, sub: `${past} past, ${soon} within 7 days · ${usd(sum(inStock, storageFee))} fees`, icon: "clock", tone: "orange" },
    ];
  },
  "/shipments": (rows) => {
    const active = rows.filter((s) => s.stage !== "Delivered");
    const cargo = loadRows("/warehouse", d.warehouse);
    const soon = active.filter((s) => s.eta >= today() && s.eta <= inDays(14));
    return [
      { label: "Active shipments", value: active.length, sub: `${active.filter((s) => s.mode === "Air").length} air, ${active.filter((s) => s.mode !== "Air").length} sea`, icon: "truck", tone: "blue" },
      { label: "In transit", value: rows.filter((s) => s.stage === "In Transit").length, sub: "on the water or in the air", icon: "plane", tone: "teal" },
      { label: "Arriving in 14 days", value: soon.length, sub: soon.map((s) => s.id).join(", ") || "none", icon: "clock", tone: "orange" },
      { label: "Cargo on active shipments", value: sum(cargo.filter((w) => active.some((s) => s.id === w.shipment)), (w) => kg(w.weight)).toLocaleString("en-US") + " kg", sub: `${cargo.filter((w) => active.some((s) => s.id === w.shipment)).length} item(s)`, icon: "scale", tone: "navy" },
    ];
  },
  "/documents": (rows) => [
    { label: "Documents", value: rows.length, sub: `${new Set(rows.map((r) => r.order)).size} order(s) covered`, icon: "doc", tone: "blue" },
    { label: "Visible to customers", value: rows.filter((r) => r.visible === "Yes").length, sub: "shown in the customer portal", icon: "eye", tone: "green" },
    { label: "Not shared yet", value: rows.filter((r) => r.visible !== "Yes").length, sub: "staff only", icon: "alert", tone: "orange" },
    { label: "Customs and BoL", value: rows.filter((r) => r.type === "Customs" || r.type === "BoL").length, sub: "shipping paperwork", icon: "box", tone: "navy" },
  ],
  "/messages": (rows) => [
    { label: "Conversations", value: rows.length, sub: `${sum(rows, (r) => r.count)} messages in total`, icon: "chat", tone: "blue" },
    { label: "Unread", value: rows.filter((r) => r.status === "Unread").length, sub: "need a reply", icon: "alert", tone: "red" },
    { label: "High priority", value: rows.filter((r) => r.priority === "High" && r.status !== "Resolved").length, sub: `${rows.filter((r) => r.status === "Resolved").length} resolved`, icon: "alert", tone: "orange" },
    { label: "By channel", value: new Set(rows.map((r) => r.channel)).size, sub: `${rows.filter((r) => r.channel === "WhatsApp").length} WhatsApp, ${rows.filter((r) => r.channel === "Portal").length} portal, ${rows.filter((r) => r.channel === "Email").length} email`, icon: "inbox", tone: "navy" },
  ],
  "/content": (rows) => [
    { label: "Published posts", value: rows.filter((r) => r.status === "Published").length, sub: "live on the website", icon: "doc", tone: "green" },
    { label: "Drafts", value: rows.filter((r) => r.status === "Draft").length, sub: "not published yet", icon: "edit", tone: "orange" },
    { label: "Total views", value: sum(rows, (r) => r.views).toLocaleString("en-US"), sub: "all posts", icon: "eye", tone: "blue" },
    { label: "Latest post", value: rows[0]?.date || "-", sub: rows[0]?.title || "", icon: "clock", tone: "navy" },
  ],
};
