import { useState } from "react";
import * as d from "../data/mock";
import { loadRows, canSeeCost, hideConfidential } from "../store";
import { Card, Head, Stat } from "../components/ui";
import { HBars, SegBar, TrendChart } from "../components/charts";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const kg = (w) => parseFloat(String(w || "0").replace(/,/g, "")) || 0;

// Dataset name -> [path, fallback rows]. Used by Export CSV.
const DATASETS = {
  Invoices: ["/invoices", d.invoices], Payments: ["/payments", []], Requests: ["/requests", d.requests],
  Orders: ["/orders", d.orders], Quotations: ["/quotations", d.quotations], Warehouse: ["/warehouse", d.warehouse], Shipments: ["/shipments", d.shipments],
};

function toCsv(rows: any[]) {
  if (!rows.length) return "";
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r).filter((k) => typeof r[k] !== "object")))];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}

export default function Reports({ user }) {
  const [dataset, setDataset] = useState("Invoices");
  const [msg, setMsg] = useState("");

  const invoices = loadRows("/invoices", d.invoices);
  const payments = loadRows("/payments", []);
  const requests = loadRows("/requests", d.requests);
  const orders = loadRows("/orders", d.orders);
  const warehouse = loadRows("/warehouse", d.warehouse);
  const shipments = loadRows("/shipments", d.shipments);
  const customers = loadRows("/customers", d.customers);

  const billed = invoices.reduce((s, i) => s + Number(i.amount), 0);
  const collected = invoices.reduce((s, i) => s + Number(i.paid), 0);
  const overdueBalance = invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount - i.paid, 0);
  const converted = requests.filter((r) => r.status === "Converted to Order").length;
  const orderValue = orders.reduce((s, o) => s + Number(o.total), 0);

  // Top customers by invoiced amount.
  const byCustomer = Object.entries<number>(invoices.reduce((m, i) => ({ ...m, [i.customer]: (m[i.customer] || 0) + Number(i.amount) }), {} as Record<string, number>))
    .sort((a, b) => b[1] - a[1]).slice(0, 5);
  // Collected money by payment method.
  const byMethod = Object.entries<number>(payments.reduce((m, p) => ({ ...m, [p.method]: (m[p.method] || 0) + Number(p.amount) }), {})).sort((a, b) => b[1] - a[1]);

  const exportCsv = () => {
    const [path, fallback] = DATASETS[dataset];
    const csv = toCsv(loadRows(path, fallback).map((r) => (canSeeCost(user) ? r : hideConfidential(r))));
    if (!csv) { setMsg(`No ${dataset.toLowerCase()} to export yet.`); return; }
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `sinai-cargowave-${dataset.toLowerCase()}.csv` });
    a.click();
    URL.revokeObjectURL(url);
    setMsg(`${dataset} exported.`);
  };

  return (
    <>
      <Head
        title="Reports"
        text="Revenue, collections and operations at a glance."
        action={
          <div className="p-inline">
            <select className="p-select" value={dataset} onChange={(e) => { setDataset(e.target.value); setMsg(""); }} aria-label="Data to export">
              {Object.keys(DATASETS).map((k) => <option key={k}>{k}</option>)}
            </select>
            <button className="p-btn ghost" onClick={exportCsv}>Export CSV</button>
          </div>
        }
      />
      <div className="p-body">
        {msg && <div className="p-alert"><span>{msg}</span><button className="p-link" onClick={() => setMsg("")}>Dismiss</button></div>}

        <div className="p-stats">
          <Stat icon="doc" tone="blue" label="Total invoiced" value={usd(billed)} sub={`${invoices.length} invoices`} />
          <Stat icon="check" tone="green" label="Collected" value={usd(collected)} sub={`${billed ? Math.round((collected / billed) * 100) : 0}% collection rate`} />
          <Stat icon="clock" tone="orange" label="Outstanding" value={usd(billed - collected)} sub={`${usd(overdueBalance)} overdue`} />
          <Stat icon="box" tone="navy" label="Order value" value={usd(orderValue)} sub={`${orders.length} orders, avg ${usd(orders.length ? orderValue / orders.length : 0)}`} />
        </div>
        <div className="p-stats compact">
          <Stat icon="inbox" tone="blue" label="Requests" value={requests.length} sub={`${converted} converted to orders`} />
          <Stat icon="check" tone="green" label="Request to order rate" value={`${requests.length ? Math.round((converted / requests.length) * 100) : 0}%`} />
          <Stat icon="users" tone="teal" label="Customers" value={customers.length} />
          <Stat icon="warehouse" tone="gold" label="Warehouse stock" value={`${warehouse.filter((w) => w.status === "In stock").reduce((s, w) => s + kg(w.weight), 0).toLocaleString("en-US")} kg`} sub={`${shipments.length} shipments`} />
        </div>

        <div className="p-grid">
          <Card title="Revenue by month">
            <p className="p-card-sub">Sample history. Real monthly totals come with the backend.</p>
            <TrendChart months={d.monthly.months} series={[
              { name: "Invoiced", color: "var(--v1)", values: d.monthly.invoiced },
              { name: "Collected", color: "var(--v2)", values: d.monthly.collected },
            ]} />
          </Card>
          <Card title="Invoice status">
            <SegBar tall format={usd} parts={[
              { label: "Paid", value: invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0), color: "var(--v1)", ink: "#ffffff" },
              { label: "Partial", value: invoices.filter((i) => i.status === "Partial").reduce((s, i) => s + i.amount, 0), color: "var(--v4)" },
              { label: "Unpaid", value: invoices.filter((i) => i.status === "Unpaid").reduce((s, i) => s + i.amount, 0), color: "var(--v3)" },
              { label: "Overdue", value: invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0), color: "var(--crit)", ink: "#ffffff" },
            ]} />
          </Card>
        </div>

        <div className="p-3grid">
          <Card title="Top customers by invoiced">
            {byCustomer.length ? <HBars color="var(--v1)" max={byCustomer[0][1]} data={byCustomer.map(([label, value]) => ({ label, value: Math.round(value), note: "invoiced" }))} format={usd} /> : <p className="body">No invoices yet.</p>}
          </Card>
          <Card title="Payments by method">
            {byMethod.length ? <HBars color="var(--v2)" max={byMethod[0][1]} data={byMethod.map(([label, value]) => ({ label, value: Math.round(value), note: "collected" }))} format={usd} /> : <p className="body">No payments recorded yet. Record one from Invoices.</p>}
          </Card>
          <Card title="Requests by status">
            <HBars color="var(--v3)" data={d.requestFlow.map((s) => ({ label: s, value: requests.filter((r) => r.status === s).length, note: "requests" }))} />
          </Card>
        </div>

        <div className="p-2grid">
          <Card title="Requests by type">
            <SegBar tall parts={[
              { label: "Vehicle", value: requests.filter((r) => r.type === "Vehicle").length, color: "var(--v1)", ink: "#ffffff" },
              { label: "Parts", value: requests.filter((r) => r.type === "Parts").length, color: "var(--v2)" },
              { label: "Shipping", value: requests.filter((r) => r.type === "Shipping").length, color: "var(--v3)" },
            ]} />
          </Card>
          <Card title="Shipments by mode">
            <SegBar tall parts={[["Shared container", "Shared"], ["Full container", "Full container"], ["RoRo", "RoRo"], ["Air", "Air"]].map(([m, key], i) => ({ label: m, value: shipments.filter((s) => String(s.mode).includes(key)).length, color: ["var(--v1)", "var(--v2)", "var(--v3)", "var(--v4)"][i], ink: i === 0 ? "#ffffff" : undefined }))} />
          </Card>
        </div>
      </div>
    </>
  );
}
