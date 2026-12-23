import { Link } from "react-router-dom";
import * as d from "../data/mock";
import { loadRows, daysSince, getSettings } from "../store";
import { Badge, Card, Head, Stat } from "../components/ui";
import { HBars, Progress, SegBar, TrendChart } from "../components/charts";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const kg = (w) => parseFloat(String(w || "0").replace(/,/g, "")) || 0;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const REQ_TYPES: [string, string, string?][] = [["Vehicle", "var(--v1)", "#ffffff"], ["Parts", "var(--v2)"], ["Product", "var(--v4)"], ["Shipping", "var(--v3)"]];
const WH_CATS: [string, string, string?][] = [["Vehicle", "var(--v1)", "#ffffff"], ["Part", "var(--v2)"], ["Product", "var(--v4)"], ["Barrels", "var(--v3)"], ["Boxes", "#7b61c9", "#ffffff"], ["Cargo", "#5f6b7a", "#ffffff"]];
const countBy = (items, stages, pick) => stages.map((s) => ({ label: s, value: items.filter((i) => pick(i) === s).length }));

export default function Dashboard({ user }) {
  const requests = loadRows("/requests", d.requests);
  const quotations = loadRows("/quotations", d.quotations);
  const orders = loadRows("/orders", d.orders);
  const invoices = loadRows("/invoices", d.invoices);
  const warehouse = loadRows("/warehouse", d.warehouse);
  const shipments = loadRows("/shipments", d.shipments);
  const messages = loadRows("/messages", d.messages);
  const customers = loadRows("/customers", d.customers);

  const billed = invoices.reduce((s, i) => s + Number(i.amount), 0);
  const collected = invoices.reduce((s, i) => s + Number(i.paid), 0);
  const overdue = invoices.filter((i) => i.status === "Overdue");
  const overdueBalance = overdue.reduce((s, i) => s + i.amount - i.paid, 0);
  const notDue = billed - collected - overdueBalance;
  const unpaid = invoices.filter((i) => i.status !== "Paid");
  const newReq = requests.filter((r) => r.status === "New").length;
  const openReq = requests.filter((r) => r.status !== "Converted to Order").length;
  const unread = messages.filter((m) => m.status === "Unread").length;
  const inStock = warehouse.filter((w) => w.status === "In stock");
  const receipts = loadRows("/receipts", d.receipts).filter((r) => r.status === "Pending");
  const pendingAct = customers.filter((c) => c.status === "Pending activation").length;
  const sourced = orders.filter((o) => o.purchaseCost);
  const cost = sourced.reduce((s, o) => s + Number(o.purchaseCost || 0), 0);
  const margin = sourced.reduce((s, o) => s + Number(o.margin || 0), 0);
  const active = shipments.filter((s) => s.stage !== "Delivered");

  return (
    <>
      <Head title={`Welcome, ${user.name.split(" ")[0]}`} text="Summary of requests, money, warehouse and shipments." />
      <div className="p-body">
        {(newReq > 0 || overdue.length > 0) && (
          <div className="p-alert">
            <span><b>{newReq}</b> new request{newReq === 1 ? "" : "s"} · <b>{overdue.length}</b> overdue invoice{overdue.length === 1 ? "" : "s"} · <b>{unread}</b> unread message{unread === 1 ? "" : "s"}</span>
            <Link className="p-link" to="/requests">Open requests →</Link>
          </div>
        )}

        <div className="p-stats">
          <Stat icon="doc" tone="blue" label="Total invoiced" value={usd(billed)} sub={`${invoices.length} invoices`} />
          <Stat icon="check" tone="green" label="Collected" value={usd(collected)} sub={`${billed ? Math.round((collected / billed) * 100) : 0}% of invoiced`} />
          <Stat icon="clock" tone="orange" label="Outstanding" value={usd(billed - collected)} sub={`${unpaid.length} unpaid, ${overdue.length} overdue`} />
          <Stat icon="money" tone="teal" label="Exchange rate" value={`GH₵${getSettings().rate}`} sub="per 1 USD" />
        </div>

        <div className="p-grid">
          <Card title="Revenue by month">
            <p className="p-card-sub">Sample history. Real monthly totals come with the backend.</p>
            <TrendChart
              months={d.monthly.months}
              series={[
                { name: "Invoiced", color: "var(--v1)", values: d.monthly.invoiced },
                { name: "Collected", color: "var(--v2)", values: d.monthly.collected },
              ]}
            />
          </Card>
          <Card title="Receivables">
            <Progress value={collected} total={billed} label="of invoiced money collected" />
            <SegBar
              format={usd}
              parts={[
                { label: "Collected", value: collected, color: "var(--v1)" },
                { label: "Not yet due", value: Math.max(0, notDue), color: "var(--v4)" },
                { label: "Overdue", value: overdueBalance, color: "var(--crit)" },
              ]}
            />
            <Link className="p-link" to="/invoices">Open invoices →</Link>
          </Card>
        </div>

        <div className="p-sec"><h3 className="h6">Operations</h3><small>Click a card to open the section</small></div>
        <div className="p-stats compact">
          <Stat to="/requests" icon="inbox" tone="blue" label="Open requests" value={openReq} sub={`${newReq} new`} />
          <Stat to="/quotations" icon="doc" tone="orange" label="Quotes awaiting reply" value={quotations.filter((q) => q.status === "Sent").length} sub={`${quotations.filter((q) => q.status === "Approved").length} approved`} />
          <Stat to="/orders" icon="box" tone="navy" label="Active orders" value={orders.length} sub={`${usd(orders.reduce((s, o) => s + Number(o.total), 0))} value`} />
          <Stat to="/customers" icon="users" tone="teal" label="Customers" value={customers.length} sub={`${customers.filter((c) => c.status === "Active").length} active`} />
          <Stat to="/warehouse" icon="warehouse" tone="gold" label="Items in warehouse" value={inStock.length} sub={`${inStock.reduce((s, w) => s + kg(w.weight), 0).toLocaleString("en-US")} kg`} />
          <Stat to="/shipments" icon="truck" tone="blue" label="Active shipments" value={active.length} sub={`${active.filter((s) => String(s.mode).startsWith("Ocean")).length} sea, ${active.filter((s) => s.mode === "Air").length} air`} />
          <Stat to="/messages" icon="chat" tone="red" label="Unread messages" value={unread} sub={`${messages.length} conversations`} />
          <Stat to="/documents" icon="doc" tone="green" label="Documents" value={loadRows("/documents", d.documents).length} sub="uploaded" />
        </div>

        <div className="p-3grid">
          <Card title="Request pipeline">
            <HBars color="var(--v1)" data={countBy(requests, d.requestFlow, (r) => r.status).map((x) => ({ ...x, to: "/requests", note: "requests" }))} />
          </Card>
          <Card title="Orders by purchase stage">
            <HBars color="var(--v2)" data={countBy(orders, d.purchaseStages, (o) => o.stage).map((x) => ({ ...x, to: "/orders", note: "orders" }))} />
          </Card>
          <Card title="Shipments by stage">
            <HBars color="var(--v3)" data={countBy(shipments, d.shipmentStages, (s) => s.stage).map((x) => ({ ...x, to: "/shipments", note: "shipments" }))} />
          </Card>
        </div>

        <div className="p-2grid">
          <Card title="Requests by type">
            <SegBar tall parts={REQ_TYPES.map(([t, color, ink]) => ({ label: t, value: requests.filter((r) => r.type === t).length, color, ink }))} />
          </Card>
          <Card title="Warehouse stock by category">
            {inStock.length ? (
              <SegBar tall format={(v) => `${v.toLocaleString("en-US")} kg`} parts={[
                ...WH_CATS.filter(([c]) => inStock.some((w) => w.category === c)),
                ...[...new Set<string>(inStock.map((w) => w.category))].filter((c) => !WH_CATS.some(([k]) => k === c)).map((c): [string, string, string?] => [c || "Other", "#a0a7b0"]),
              ].map(([c, color, ink]) => ({ label: c, value: inStock.filter((w) => (w.category || "Other") === c).reduce((s, w) => s + kg(w.weight), 0), color, ink }))} />
            ) : <p className="body">No items in stock right now.</p>}
          </Card>
        </div>

        <div className="p-grid">
          <div className="p-col">
            <Card title="Latest requests" action={<Link className="p-link" to="/requests">View all</Link>}>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Customer</th><th>Request</th><th>Status</th></tr></thead>
                  <tbody>
                    {requests.slice(0, 5).map((r) => (
                      <tr key={r.id}><td><Link className="p-link" to={`/requests/${r.id}`}>{r.id}</Link></td><td>{r.customer}</td><td>{r.title}</td><td><Badge value={r.status} /></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card title="Invoices needing follow-up" action={<Link className="p-link" to="/invoices">View all</Link>}>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Invoice</th><th>Customer</th><th>Balance</th><th>Due</th><th>Status</th></tr></thead>
                  <tbody>
                    {unpaid.map((i) => (
                      <tr key={i.id}><td><Link className="p-link" to={`/invoices/${i.id}`}>{i.id}</Link></td><td>{i.customer}</td><td>{usd(i.amount - i.paid)}</td><td>{i.due}</td><td><Badge value={i.status} /></td></tr>
                    ))}
                    {!unpaid.length && <tr><td colSpan={5} className="muted">Everything is paid.</td></tr>}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card title="Warehouse snapshot" action={<Link className="p-link" to="/warehouse">View all</Link>}>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Item</th><th>Customer</th><th>Location</th><th>Days stored</th><th>Status</th></tr></thead>
                  <tbody>
                    {warehouse.slice(0, 5).map((w) => (
                      <tr key={w.id}><td><Link className="p-link" to={`/warehouse/${w.id}`}>{w.item}</Link></td><td>{w.customer}</td><td>{w.location}</td><td>{daysSince(w.received)}</td><td><Badge value={w.status} /></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div className="p-col">
            {user.role === "Super Admin" && (
              <Card title="Procurement & margins" className="p-internal">
                <span className="p-internal-tag">Admin only</span>
                <dl className="p-dl">
                  <dt>Sourced orders</dt><dd>{sourced.length}</dd>
                  <dt>Purchase cost</dt><dd>{usd(cost)}</dd>
                  <dt>Margin earned</dt><dd><b>{usd(margin)}</b> ({cost ? Math.round((margin / cost) * 100) : 0}% on cost)</dd>
                </dl>
                <Link className="p-link" to="/suppliers">Manage suppliers →</Link>
              </Card>
            )}
            <Card title="Needs attention">
              <ul className="p-notes">
                <li>{plural(newReq, "new request")} to review</li>
                <li>{plural(overdue.length, "overdue invoice")}, {usd(overdueBalance)} unpaid</li>
                <li>{plural(unread, "unread customer message")}</li>
                <li>{plural(quotations.filter((q) => q.status === "Expired").length, "expired quotation")}</li>
                <li><Link className="p-link" to="/payment-verification">{plural(receipts.length, "payment receipt")} to verify</Link></li>
                <li>{plural(pendingAct, "customer")} waiting for email activation</li>
              </ul>
            </Card>
            <Card title="Next arrivals">
              <ul className="p-notes">
                {[...active].sort((a, b) => String(a.eta).localeCompare(String(b.eta))).map((s) => (
                  <li key={s.id}><Link className="p-link" to={`/shipments/${s.id}`}>{s.id}</Link> {s.route}<small>ETA {s.eta} · {s.stage}</small></li>
                ))}
              </ul>
            </Card>
            <Card title="Recent activity">
              <ul className="p-notes">
                {d.activity.map((a, i) => <li key={i}><b>{a.who}</b> {a.what}<small>{a.when}</small></li>)}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
