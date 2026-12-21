import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock.js";
import { loadRows } from "../store.js";
import { Badge, Card, Stat } from "../components/ui.jsx";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");

export default function CustomerDetail() {
  const { id } = useParams();
  const c = loadRows("/customers", d.customers).find((x) => x.id === id);
  if (!c) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Customer not found.</p><Link className="p-link" to="/customers">← Back to customers</Link></div>;

  const requests = loadRows("/requests", d.requests).filter((r) => r.customer === c.name);
  const orders = loadRows("/orders", d.orders).filter((o) => o.customer === c.name);
  const invoices = loadRows("/invoices", d.invoices).filter((i) => i.customer === c.name);
  const items = loadRows("/warehouse", d.warehouse).filter((w) => w.customer === c.name);
  const msgs = loadRows("/messages", d.messages).filter((m) => m.customer === c.name);
  const billed = invoices.reduce((s, i) => s + i.amount, 0);
  const paid = invoices.reduce((s, i) => s + i.paid, 0);

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/customers">← Back to customers</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{c.id} · customer since {c.joined}</span><h1 className="h5">{c.name}</h1></div>
        <Badge value={c.status} />
      </div>

      <div className="p-stats">
        <Stat icon="inbox" tone="blue" label="Requests" value={requests.length} sub={`${requests.filter((r) => r.status !== "Converted to Order").length} still open`} />
        <Stat icon="box" tone="navy" label="Orders" value={orders.length} sub={usd(orders.reduce((s, o) => s + o.total, 0)) + " order value"} />
        <Stat icon="check" tone="green" label="Paid" value={usd(paid)} sub={`of ${usd(billed)} billed`} />
        <Stat icon="clock" tone="orange" label="Balance owed" value={usd(billed - paid)} sub={`${invoices.filter((i) => i.status === "Overdue").length} overdue`} />
      </div>

      <div className="p-grid">
        <div className="p-col">
          <Card title="Requests">
            <div className="table-wrap"><table>
              <thead><tr><th>ID</th><th>Request</th><th>Budget</th><th>Status</th></tr></thead>
              <tbody>
                {requests.map((r) => <tr key={r.id}><td><Link className="p-link" to={`/requests/${r.id}`}>{r.id}</Link></td><td>{r.title}</td><td>{usd(r.budget)}</td><td><Badge value={r.status} /></td></tr>)}
                {!requests.length && <tr><td colSpan={4} className="muted">No requests yet.</td></tr>}
              </tbody>
            </table></div>
          </Card>
          <Card title="Orders and invoices">
            <div className="table-wrap"><table>
              <thead><tr><th>Order</th><th>Item</th><th>Total</th><th>Stage</th><th>Invoice</th></tr></thead>
              <tbody>
                {orders.map((o) => {
                  const inv = invoices.find((i) => i.id === o.invoice);
                  return <tr key={o.id}><td><Link className="p-link" to={`/orders/${o.id}`}>{o.id}</Link></td><td>{o.item}</td><td>{usd(o.total)}</td><td><Badge value={o.stage} /></td><td>{inv ? <Link className="p-link" to={`/invoices/${inv.id}`}>{inv.id} · {inv.status}</Link> : "-"}</td></tr>;
                })}
                {!orders.length && <tr><td colSpan={5} className="muted">No orders yet.</td></tr>}
              </tbody>
            </table></div>
          </Card>
          <Card title="Warehouse items">
            <div className="table-wrap"><table>
              <thead><tr><th>Item</th><th>Location</th><th>Weight</th><th>Status</th></tr></thead>
              <tbody>
                {items.map((w) => <tr key={w.id}><td><Link className="p-link" to={`/warehouse/${w.id}`}>{w.id}</Link> {w.item}</td><td>{w.location}</td><td>{w.weight}</td><td><Badge value={w.status} /></td></tr>)}
                {!items.length && <tr><td colSpan={4} className="muted">Nothing at the warehouse.</td></tr>}
              </tbody>
            </table></div>
          </Card>
        </div>
        <div className="p-col">
          <Card title="Contact">
            <dl className="p-dl">
              <dt>Email</dt><dd>{c.email}</dd>
              <dt>Phone</dt><dd>{c.phone}</dd>
              <dt>Location</dt><dd>{c.city}, {c.country}</dd>
              <dt>Joined</dt><dd>{c.joined}</dd>
            </dl>
          </Card>
          <Card title="Conversations">
            <ul className="p-notes">
              {msgs.map((m) => <li key={m.id}><b>{m.channel}</b> about {m.about}<small>{m.last} · {m.when}</small></li>)}
              {!msgs.length && <li>No messages.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
