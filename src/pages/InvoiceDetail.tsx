import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock";
import { getSettings, loadRows, saveRows } from "../store";
import { recordPayment } from "../flows";
import { Badge, Card, Stat } from "../components/ui";
import DocSheet from "../components/DocSheet";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const stamp = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const todayStr = () => new Date().toISOString().slice(0, 10);
const METHOD_NAMES = { bank: "Bank transfer", momo: "Mobile money", card: "Card", cash: "Cash" };

export default function InvoiceDetail({ user }) {
  const { id } = useParams();
  const [tick, setTick] = useState(0); // re-read saved data after a change
  void tick;
  const invoice = loadRows("/invoices", d.invoices).find((i) => i.id === id);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Bank transfer");
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");

  if (!invoice) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Invoice not found.</p><Link className="p-link" to="/invoices">← Back to invoices</Link></div>;

  const settings = getSettings();
  const balance = invoice.amount - invoice.paid;
  const payments = loadRows("/payments", []).filter((p) => p.invoice === id);
  const customer = loadRows("/customers", d.customers).find((c) => c.name === invoice.customer);
  const order = loadRows("/orders", d.orders).find((o) => o.id === invoice.order);
  const quote = order && loadRows("/quotations", d.quotations).find((q) => q.id === order.quotation);
  const methods = Object.entries(METHOD_NAMES).filter(([k]) => settings.methods[k]).map(([, v]) => v);
  const overdueDays = invoice.status !== "Paid" && invoice.due < todayStr() ? Math.round((new Date(todayStr()).getTime() - new Date(invoice.due).getTime()) / 864e5) : 0;

  // Line items: use the quotation breakdown when it matches the invoice, otherwise one line for the order.
  const lines = quote && Number(quote.total) === Number(invoice.amount)
    ? [[quote.item, quote.itemCost], ["Shipping and handling", quote.shipping], ["Service fee", quote.fee]]
    : [[order?.item || `Order ${invoice.order}`, invoice.amount]];

  const patchInvoice = (p) => saveRows("/invoices", loadRows("/invoices", d.invoices).map((i) => (i.id === id ? { ...i, ...p } : i)));
  const pay = (e) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!(amt > 0) || amt > balance) return;
    recordPayment(invoice, amt, method, user.name, ref);
    setAmount(""); setRef("");
    setTick(tick + 1);
  };
  const remind = () => {
    patchInvoice({ log: [...(invoice.log || []), { text: `Payment reminder sent to ${customer?.email || invoice.customer}`, when: stamp(), by: user.name }] });
    setNotice(`Reminder logged for ${invoice.customer}. Email sending is connected with the backend.`);
    setTick(tick + 1);
  };
  const addNote = (e) => { e.preventDefault(); if (!note.trim()) return; patchInvoice({ notes: [...(invoice.notes || []), note] }); setNote(""); setTick(tick + 1); };

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/invoices">← Back to invoices</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{invoice.id} · issued {invoice.issued || "-"}</span><h1 className="h5">{invoice.customer}</h1></div>
        <div className="p-inline no-print">
          <Badge value={invoice.status} />
          {invoice.status !== "Paid" && <button className="p-btn ghost" onClick={remind}>Send reminder</button>}
          <button className="p-btn ghost" onClick={() => window.print()}>Print</button>
        </div>
      </div>

      {notice && <div className="p-alert no-print"><span>{notice}</span><button className="p-link" onClick={() => setNotice("")}>Dismiss</button></div>}

      <div className="p-stats no-print">
        <Stat icon="doc" tone="blue" label="Amount" value={usd(invoice.amount)} sub={`GH₵${Math.round(invoice.amount * settings.rate).toLocaleString("en-US")}`} />
        <Stat icon="check" tone="green" label="Paid" value={usd(invoice.paid)} sub={`${payments.length} payment(s)`} />
        <Stat icon="clock" tone="orange" label="Balance" value={usd(balance)} sub={`GH₵${Math.round(balance * settings.rate).toLocaleString("en-US")}`} />
        <Stat icon="alert" tone={overdueDays ? "red" : "navy"} label="Due" value={invoice.due} sub={invoice.status === "Paid" ? "paid in full" : overdueDays ? `${overdueDays} day(s) overdue` : "not yet due"} />
      </div>

      <div className="p-grid">
        <div className="p-col">
          <div className="print-keep">
            <DocSheet
              kind="Invoice" number={invoice.id} badge={<Badge value={invoice.status} />}
              billTo={{ name: invoice.customer, email: customer?.email, phone: customer?.phone, location: customer ? `${customer.city}, ${customer.country}` : "" }}
              meta={[["Issued", invoice.issued || "-"], ["Due", invoice.due], ["Order", invoice.order], ["Quotation", order?.quotation || "-"]]}
              lines={lines}
              totals={[["Invoice total", invoice.amount], ["Paid so far", invoice.paid], ["Balance due", balance, true]]}
              notes={`Please pay by ${invoice.due} using ${methods.join(", ") || "an agreed method"} and quote ${invoice.id} as the reference.`}
            />
          </div>
        </div>

        <div className="p-col no-print">
          <Card title="Record payment">
            {balance > 0 ? (
              <form className="p-form" onSubmit={pay}>
                <label className="field">Amount (USD), balance {usd(balance)}<input required type="number" min="0.01" step="0.01" max={balance} value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
                <label className="field">Method
                  <select value={method} onChange={(e) => setMethod(e.target.value)}>{Object.values(METHOD_NAMES).map((m) => <option key={m}>{m}</option>)}</select>
                </label>
                <label className="field">Reference (optional)<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Transfer ID or MoMo number" /></label>
                <button className="p-btn">Save payment</button>
              </form>
            ) : <p className="body">This invoice is fully paid.</p>}
          </Card>

          <Card title={`Payments (${payments.length})`}>
            {payments.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Receipt</th><th>Date</th><th>Amount</th><th>Method</th></tr></thead>
                  <tbody>{payments.map((p) => <tr key={p.id}><td><Link className="p-link" to={`/payments/${p.id}`}>{p.id}</Link></td><td>{p.date}</td><td>{usd(p.amount)}</td><td>{p.method}</td></tr>)}</tbody>
                </table>
              </div>
            ) : <p className="body">No payments recorded yet.</p>}
          </Card>

          <Card title="Linked records">
            <dl className="p-dl">
              <dt>Order</dt><dd>{order ? <Link className="p-link" to={`/orders/${order.id}`}>{order.id} · {order.stage}</Link> : invoice.order}</dd>
              <dt>Quotation</dt><dd>{order?.quotation ? <Link className="p-link" to={`/quotations/${order.quotation}`}>{order.quotation}</Link> : "-"}</dd>
              <dt>Customer</dt><dd>{customer ? <Link className="p-link" to={`/customers/${customer.id}`}>{customer.name}</Link> : invoice.customer}</dd>
              <dt>Phone</dt><dd>{customer?.phone || "-"}</dd>
            </dl>
          </Card>

          <Card title="Notes">
            <ul className="p-notes">{(invoice.notes || []).map((n, i) => <li key={i}>{n}</li>)}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Private note (e.g. promised to pay Friday)..." /></label>
              <button className="p-btn ghost">Add</button>
            </form>
          </Card>

          <Card title="History">
            <ul className="p-history">
              <li>Invoice issued<small>{invoice.issued || "-"}</small></li>
              {(invoice.log || []).map((h, i) => <li key={i}>{h.text}<small>{h.when} · {h.by}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
