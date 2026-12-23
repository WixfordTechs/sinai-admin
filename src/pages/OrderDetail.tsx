import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock";
import { getSettings, loadRows, saveRows, canSeeCost } from "../store";
import { createInvoice } from "../flows";
import { Badge, Card, Stepper } from "../components/ui";

const usd = (n) => "$" + Number(n).toLocaleString("en-US");

export default function OrderDetail({ user }) {
  const { id } = useParams();
  const [rows, setRows] = useState(() => loadRows("/orders", d.orders));
  const order = rows.find((o) => o.id === id);
  const [note, setNote] = useState("");

  if (!order) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Order not found.</p><Link className="p-link" to="/orders">← Back to orders</Link></div>;

  const invoice = loadRows("/invoices", d.invoices).find((i) => i.id === order.invoice);
  const request = loadRows("/requests", d.requests).find((r) => r.id === (loadRows("/quotations", d.quotations).find((q) => q.id === order.quotation)?.request));
  const items = loadRows("/warehouse", d.warehouse).filter((w) => w.customer === order.customer && order.item && w.item === order.item);

  const stage = d.purchaseStages.indexOf(order.stage);
  const customer = loadRows("/customers", d.customers).find((c) => c.name === order.customer);
  const quote = loadRows("/quotations", d.quotations).find((q) => q.id === order.quotation);
  const docs = loadRows("/documents", d.documents).filter((x) => x.order === order.id);
  const allItems = loadRows("/warehouse", d.warehouse).filter((w) => w.customer === order.customer);
  const shipIds = [...new Set(items.map((w) => w.shipment).filter(Boolean))];
  const orderShipments = loadRows("/shipments", d.shipments).filter((s) => shipIds.includes(s.id));
  const rate = getSettings().rate;
  const patch = (p) => {
    const next = rows.map((o) => (o.id === id ? { ...o, ...p } : o));
    setRows(next);
    saveRows("/orders", next);
  };
  const setStage = (s) => patch({ stage: s, log: [...(order.log || []), { text: `Stage changed to "${s}"`, when: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }), by: user.name }] });
  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    patch({ notes: [...(order.notes || []), note] });
    setNote("");
  };

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/orders">← Back to orders</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{order.id}</span><h1 className="h5">{order.item}</h1></div>
        <div className="p-inline">
          <select className="p-select" value={order.stage} onChange={(e) => setStage(e.target.value)}>{d.purchaseStages.map((s) => <option key={s}>{s}</option>)}</select>
          {!invoice && <button className="p-btn ghost" onClick={() => { createInvoice(order); setRows(loadRows("/orders", d.orders)); }}>Create invoice</button>}
          {stage < d.purchaseStages.length - 1 && <button className="p-btn" onClick={() => setStage(d.purchaseStages[stage + 1])}>Next: {d.purchaseStages[stage + 1]}</button>}
        </div>
      </div>

      <Card title="Purchase progress"><Stepper stages={d.purchaseStages} current={stage} /></Card>

      <div className="p-grid">
        <div className="p-col">
          <Card title="Order summary">
            <dl className="p-dl">
              <dt>Customer</dt><dd>{order.customer}</dd>
              <dt>Item</dt><dd>{order.item}</dd>
              <dt>Source</dt><dd>{order.source || "-"}</dd>
              <dt>Order value</dt><dd>{usd(order.total)}</dd>
              <dt>Created</dt><dd>{order.created || "-"}</dd>
              <dt>Assigned to</dt><dd>{order.assignee || "-"}</dd>
              <dt>Quotation</dt><dd>{order.quotation ? <Link className="p-link" to="/quotations">{order.quotation}</Link> : "-"}</dd>
              <dt>Request</dt><dd>{request ? <Link className="p-link" to={`/requests/${request.id}`}>{request.id}</Link> : "-"}</dd>
              <dt>Invoice</dt><dd>{invoice ? <Link className="p-link" to={`/invoices/${invoice.id}`}>{invoice.id}</Link> : "Not created yet"}</dd>
            </dl>
          </Card>
          <Card title="Payment">
            {invoice ? (
              <dl className="p-dl">
                <dt>Invoiced</dt><dd>{usd(invoice.amount)}</dd>
                <dt>Paid</dt><dd>{usd(invoice.paid)}</dd>
                <dt>Balance</dt><dd>{usd(invoice.amount - invoice.paid)}</dd>
                <dt>Status</dt><dd><Badge value={invoice.status} /></dd>
              </dl>
            ) : <p className="body">No invoice yet. Create one from the Orders list.</p>}
          </Card>
          <Card title="Warehouse items">
            {items.length ? <ul className="p-notes">{items.map((w) => <li key={w.id}><Link className="p-link" to={`/warehouse/${w.id}`}>{w.id}</Link> {w.item}<small>{w.location} · <Badge value={w.status} /></small></li>)}</ul> : <p className="body">Nothing checked in at the warehouse for this order yet.</p>}
          </Card>
          <Card title="Customer">
            {customer ? (
              <dl className="p-dl">
                <dt>Name</dt><dd><Link className="p-link" to={`/customers/${customer.id}`}>{customer.name}</Link></dd>
                <dt>Email</dt><dd>{customer.email}</dd><dt>Phone</dt><dd>{customer.phone}</dd>
                <dt>Location</dt><dd>{customer.city}, {customer.country}</dd>
                <dt>Other warehouse items</dt><dd>{allItems.filter((w) => !items.includes(w)).length}</dd>
              </dl>
            ) : <p className="body">No customer profile for {order.customer}.</p>}
          </Card>
        </div>
        <div className="p-col">
          <Card title="Price breakdown">
            {quote ? (
              <dl className="p-dl">
                <dt>Item price</dt><dd>{usd(quote.itemCost)}</dd>
                <dt>Shipping</dt><dd>{usd(quote.shipping)}</dd>
                <dt>Service fee</dt><dd>{usd(quote.fee)}</dd>
                <dt>Total</dt><dd><b>{usd(quote.total)}</b> (GH₵{Math.round(quote.total * rate).toLocaleString("en-US")})</dd>
              </dl>
            ) : <p className="body">This order was not created from a quotation. Order value {usd(order.total)} (GH₵{Math.round(order.total * rate).toLocaleString("en-US")}).</p>}
          </Card>
          {(() => {
            // Parts and products are bought by Sinai. Supplier, cost and margin are for staff only.
            const s = order.supplier || order.purchaseCost !== undefined && order.purchaseCost !== "" ? order : quote?.supplier ? quote : null;
            if (!s || !canSeeCost(user)) return null;
            const pct = s.purchaseCost ? Math.round((Number(s.margin || 0) / Number(s.purchaseCost)) * 100) : null;
            return (
              <Card title="Sourcing" className="p-internal">
                <span className="p-internal-tag">Admin only · never shown to the customer</span>
                <dl className="p-dl">
                  <dt>Supplier</dt><dd>{s.supplier || "-"}</dd>
                  <dt>Supplier link</dt><dd>{s.supplierLink ? <a className="p-link" href={s.supplierLink} target="_blank" rel="noreferrer">Open ↗</a> : "-"}</dd>
                  <dt>Purchase cost</dt><dd>{s.purchaseCost !== undefined && s.purchaseCost !== "" ? usd(s.purchaseCost) : "-"}</dd>
                  <dt>Margin</dt><dd>{s.margin !== undefined && s.margin !== "" ? `${usd(s.margin)}${pct !== null ? ` (${pct}%)` : ""}` : "-"}</dd>
                </dl>
              </Card>
            );
          })()}
          <Card title={`Shipments (${orderShipments.length})`}>
            {orderShipments.length ? <ul className="p-notes">{orderShipments.map((s) => <li key={s.id}><Link className="p-link" to={`/shipments/${s.id}`}>{s.id}</Link> {s.mode} · {s.route}<small>ETA {s.eta} · {s.stage}</small></li>)}</ul> : <p className="body">Not on a shipment yet.</p>}
          </Card>
          <Card title={`Documents (${docs.length})`}>
            {docs.length ? <ul className="p-notes">{docs.map((x) => <li key={x.id}>{x.name}<small>{x.type} · {x.uploaded} · {x.visible === "Yes" ? "visible to customer" : "staff only"}</small></li>)}</ul> : <p className="body">No documents uploaded for this order.</p>}
          </Card>
          <Card title="Notes">
            <ul className="p-notes">{(order.notes || []).map((n, i) => <li key={i}>{n}</li>)}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (e.g. auction lot number)..." /></label>
              <button className="p-btn ghost">Add</button>
            </form>
          </Card>
          <Card title="History">
            <ul className="p-history">
              <li>Order created<small>from {order.quotation || "an existing order"}</small></li>
              {(order.log || []).map((h, i) => <li key={i}>{h.text}<small>{h.when} · {h.by}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
