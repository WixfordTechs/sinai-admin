import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as d from "../data/mock";
import { getSettings, loadRows, saveRows, canSeeCost } from "../store";
import { approveQuotation } from "../flows";
import { Badge, Card, Stat, Stepper } from "../components/ui";
import DocSheet from "../components/DocSheet";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const stamp = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const addDays = (date, n) => new Date(new Date(date).getTime() + n * 864e5).toISOString().slice(0, 10);
const FLOW = ["Draft", "Sent", "Approved"];

export default function QuotationDetail({ user }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [rows, setRows] = useState(() => loadRows("/quotations", d.quotations));
  const q = rows.find((x) => x.id === id);
  const [price, setPrice] = useState<any>(null);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [src, setSrc] = useState<any>(null); // sourcing editor (admin only)

  if (!q) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Quotation not found.</p><Link className="p-link" to="/quotations">← Back to quotations</Link></div>;

  const customer = loadRows("/customers", d.customers).find((c) => c.name === q.customer);
  const request = loadRows("/requests", d.requests).find((r) => r.id === q.request);
  const order = loadRows("/orders", d.orders).find((o) => o.quotation === q.id);
  const methods = Object.entries({ bank: "Bank transfer", momo: "Mobile money", card: "Card", cash: "Cash" }).filter(([k]) => getSettings().methods[k]).map(([, v]) => v);
  const rate = getSettings().rate;

  const save = (next) => { setRows(next); saveRows("/quotations", next); };
  const patch = (p, logText?: string) => save(rows.map((x) => (x.id === id ? { ...x, ...p, log: logText ? [...(x.log || []), { text: logText, when: stamp(), by: user.name }] : x.log } : x)));
  const total = (a) => Number(a.itemCost || 0) + Number(a.shipping || 0) + Number(a.fee || 0);

  const send = () => patch({ status: "Sent" }, "Sent to customer");
  const approve = () => {
    patch({ status: "Approved" }, "Approved");
    const { order: o, created } = approveQuotation(q);
    setNotice(created ? `Approved. Order ${o.id} was created and the request marked as converted.` : `Approved. Order ${o.id} already exists.`);
  };
  const expire = () => patch({ status: "Expired" }, "Marked as expired");
  const extend = () => patch({ expires: addDays(q.expires > new Date().toISOString().slice(0, 10) ? q.expires : new Date().toISOString().slice(0, 10), 7), status: q.status === "Expired" ? "Draft" : q.status }, "Validity extended by 7 days");
  const duplicate = () => {
    const nextNum = Math.max(2202, ...rows.map((x) => Number(String(x.id).replace("Q-", "")) + 1).filter(Number.isFinite));
    const copy = { ...q, id: "Q-" + nextNum, status: "Draft", created: new Date().toISOString().slice(0, 10), expires: addDays(new Date().toISOString().slice(0, 10), 7), log: [{ text: `Copied from ${q.id}`, when: stamp(), by: user.name }] };
    save([copy, ...rows]);
    nav(`/quotations/${copy.id}`);
  };
  const savePrice = () => {
    const t = total(price);
    patch({ itemCost: Number(price.itemCost), shipping: Number(price.shipping), fee: Number(price.fee), total: t }, `Prices updated, new total ${usd(t)}`);
    setPrice(null);
  };
  const addNote = (e) => { e.preventDefault(); if (!note.trim()) return; patch({ notes: [...(q.notes || []), note] }); setNote(""); };

  // Auto parts are sourced and bought by Sinai: supplier, purchase cost and margin stay in the admin panel.
  // The customer only ever sees the item price (cost + margin), shipping, fee and total.
  const sourced = request?.type === "Parts" || q.purchaseCost !== undefined;
  const showCost = canSeeCost(user);
  const marginPct = q.purchaseCost ? Math.round((Number(q.margin || 0) / Number(q.purchaseCost)) * 100) : null;
  const saveSourcing = () => {
    const cost = Number(src.purchaseCost || 0), margin = Number(src.margin || 0), itemCost = cost + margin;
    patch({ supplier: src.supplier, supplierLink: src.supplierLink, purchaseCost: cost, margin, itemCost, total: itemCost + Number(q.shipping || 0) + Number(q.fee || 0) }, `Sourcing updated: cost ${usd(cost)} + margin ${usd(margin)} = item price ${usd(itemCost)}`);
    setSrc(null);
  };
  const step = FLOW.indexOf(q.status === "Expired" ? "Sent" : q.status);
  const vsBudget = request?.budget ? Math.round(((q.total - request.budget) / request.budget) * 100) : null;

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/quotations">← Back to quotations</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{q.id} · created {q.created}</span><h1 className="h5">{q.item}</h1></div>
        <div className="p-inline no-print">
          <Badge value={q.status} />
          {q.status === "Draft" && <button className="p-btn" onClick={send}>Send to customer</button>}
          {q.status === "Sent" && <button className="p-btn" onClick={approve}>Mark approved</button>}
          {q.status === "Sent" && <button className="p-btn ghost" onClick={expire}>Mark expired</button>}
          {q.status !== "Approved" && <button className="p-btn ghost" onClick={extend}>{q.status === "Expired" ? "Revise (+7 days)" : "Extend 7 days"}</button>}
          <button className="p-btn ghost" onClick={duplicate}>Duplicate</button>
          <button className="p-btn ghost" onClick={() => window.print()}>Print</button>
        </div>
      </div>

      {notice && <div className="p-alert no-print"><span>{notice}</span>{order && <Link className="p-link" to={`/orders/${order.id}`}>Open order →</Link>}</div>}

      <div className="p-stats no-print">
        <Stat icon="money" tone="blue" label="Quote total" value={usd(q.total)} sub={`GH₵${Math.round(q.total * rate).toLocaleString("en-US")}`} />
        {sourced && showCost
          ? <Stat icon="inbox" tone="teal" label="Margin (admin only)" value={q.purchaseCost !== undefined ? usd(q.margin || 0) : "-"} sub={marginPct === null ? "add purchase cost below" : `${marginPct}% on purchase cost`} />
          : <Stat icon="inbox" tone="teal" label="Customer budget" value={request?.budget ? usd(request.budget) : "-"} sub={vsBudget === null ? "no budget given" : vsBudget > 0 ? `quote is ${vsBudget}% over budget` : `quote is ${-vsBudget}% under budget`} />}
        <Stat icon="clock" tone="orange" label="Valid until" value={q.expires} sub={q.status === "Approved" ? "approved" : q.expires < new Date().toISOString().slice(0, 10) ? "validity has passed" : "still valid"} />
        <Stat icon="box" tone="navy" label="Order" value={order ? order.id : "-"} sub={order ? order.stage : "not created yet"} to={order ? `/orders/${order.id}` : undefined} />
      </div>

      <div className="p-grid">
        <div className="p-col">
          <div className="print-keep">
            <DocSheet
              kind="Quotation" number={q.id} badge={<Badge value={q.status} />}
              billTo={{ name: q.customer, email: customer?.email, phone: customer?.phone, location: customer ? `${customer.city}, ${customer.country}` : "" }}
              meta={[["Date", q.created], ["Valid until", q.expires], ["Request", q.request || "-"], ["Prepared by", request?.assignee || "Sinai CargoWave"]]}
              lines={[[q.item, q.itemCost], ["Shipping and handling", q.shipping], ["Service fee", q.fee]]}
              totals={[["Subtotal", q.total], ["Total due on approval", q.total, true]]}
              notes={`Prices are valid until ${q.expires}. Payment: ${methods.join(", ") || "to be confirmed"}. Approving this quotation creates your order and invoice.`}
            />
          </div>
        </div>

        <div className="p-col no-print">
          {sourced && showCost && (
            <Card title="Sourcing" className="p-internal" action={!src && q.status !== "Approved" && <button className="p-link" onClick={() => setSrc({ supplier: q.supplier || "", supplierLink: q.supplierLink || "", purchaseCost: q.purchaseCost ?? "", margin: q.margin ?? "" })}>Edit</button>}>
              <span className="p-internal-tag">Admin only · never shown to the customer</span>
              {src ? (
                <div className="p-form">
                  <label className="field">Supplier<input value={src.supplier} onChange={(e) => setSrc({ ...src, supplier: e.target.value })} placeholder="Supplier name" /></label>
                  <label className="field">Supplier link<input value={src.supplierLink} onChange={(e) => setSrc({ ...src, supplierLink: e.target.value })} placeholder="https://…" /></label>
                  <label className="field">Purchase cost (USD)<input type="number" min="0" value={src.purchaseCost} onChange={(e) => setSrc({ ...src, purchaseCost: e.target.value })} /></label>
                  <label className="field">Margin (USD)<input type="number" min="0" value={src.margin} onChange={(e) => setSrc({ ...src, margin: e.target.value })} /></label>
                  <p className="small">Item price to customer: {usd(Number(src.purchaseCost || 0) + Number(src.margin || 0))}</p>
                  <div className="p-actions"><button className="p-btn" onClick={saveSourcing}>Save sourcing</button><button className="p-btn ghost" onClick={() => setSrc(null)}>Cancel</button></div>
                </div>
              ) : (
                <dl className="p-dl">
                  <dt>Supplier</dt><dd>{q.supplier || "-"}</dd>
                  <dt>Supplier link</dt><dd>{q.supplierLink ? <a className="p-link" href={q.supplierLink} target="_blank" rel="noreferrer">Open ↗</a> : "-"}</dd>
                  <dt>Purchase cost</dt><dd>{q.purchaseCost !== undefined ? usd(q.purchaseCost) : "-"}</dd>
                  <dt>Margin</dt><dd>{q.purchaseCost !== undefined ? `${usd(q.margin || 0)}${marginPct !== null ? ` (${marginPct}%)` : ""}` : "-"}</dd>
                  <dt>Customer sees</dt><dd><b>{usd(q.itemCost)}</b> as the part price</dd>
                </dl>
              )}
            </Card>
          )}

          <Card title="Progress"><Stepper stages={FLOW} current={step} />{q.status === "Expired" && <p className="p-ok" style={{ color: "#a12828" }}>This quotation expired on {q.expires}.</p>}</Card>

          {q.status === "Draft" && (
            <Card title="Pricing" action={!price && <button className="p-link" onClick={() => setPrice({ itemCost: q.itemCost, shipping: q.shipping, fee: q.fee })}>Edit</button>}>
              {price ? (
                <div className="p-form">
                  {[...(sourced ? [] : [["itemCost", "Item price (USD)"]]), ["shipping", "Shipping (USD)"], ["fee", "Service fee (USD)"]].map(([k, label]) => (
                    <label key={k} className="field">{label}<input type="number" min="0" value={price[k]} onChange={(e) => setPrice({ ...price, [k]: e.target.value })} /></label>
                  ))}
                  <p className="small">New total {usd(total(price))}</p>
                  <div className="p-actions"><button className="p-btn" onClick={savePrice}>Save prices</button><button className="p-btn ghost" onClick={() => setPrice(null)}>Cancel</button></div>
                </div>
              ) : <p className="body">{sourced ? "The part price comes from the Sourcing card (cost + margin). Edit shipping and fee here." : "Edit the item, shipping and fee before sending."} Sent quotations can be duplicated to revise them.</p>}
            </Card>
          )}

          <Card title="Customer">
            {customer ? (
              <dl className="p-dl">
                <dt>Name</dt><dd><Link className="p-link" to={`/customers/${customer.id}`}>{customer.name}</Link></dd>
                <dt>Email</dt><dd>{customer.email}</dd><dt>Phone</dt><dd>{customer.phone}</dd>
                <dt>Location</dt><dd>{customer.city}, {customer.country}</dd>
              </dl>
            ) : <p className="body">No customer profile for {q.customer}.</p>}
          </Card>

          <Card title="Request">
            {request ? (
              <dl className="p-dl">
                <dt>Request</dt><dd><Link className="p-link" to={`/requests/${request.id}`}>{request.id}</Link></dd>
                <dt>What they asked</dt><dd>{request.title}</dd><dt>Type</dt><dd>{request.type}</dd>
                <dt>Destination</dt><dd>{request.destination}</dd><dt>Status</dt><dd><Badge value={request.status} /></dd>
              </dl>
            ) : <p className="body">Request {q.request} is not in the list.</p>}
          </Card>

          <Card title="Notes">
            <ul className="p-notes">{(q.notes || []).map((n, i) => <li key={i}>{n}</li>)}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Private note..." /></label>
              <button className="p-btn ghost">Add</button>
            </form>
          </Card>

          <Card title="History">
            <ul className="p-history">
              <li>Quotation created<small>{q.created}</small></li>
              {(q.log || []).map((h, i) => <li key={i}>{h.text}<small>{h.when} · {h.by}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
