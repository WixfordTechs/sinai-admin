import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock.js";
import { getSettings, loadRows } from "../store.js";
import { Badge, Card, Stat } from "../components/ui.jsx";
import DocSheet from "../components/DocSheet.jsx";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");

// A payment receipt: what the customer gets after a payment is recorded.
export default function PaymentDetail() {
  const { id } = useParams();
  const payment = loadRows("/payments", []).find((p) => p.id === id);
  if (!payment) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Payment not found.</p><Link className="p-link" to="/invoices">← Back to invoices</Link></div>;

  const invoice = loadRows("/invoices", d.invoices).find((i) => i.id === payment.invoice);
  const customer = loadRows("/customers", d.customers).find((c) => c.name === payment.customer);
  const siblings = loadRows("/payments", []).filter((p) => p.invoice === payment.invoice);
  const rate = getSettings().rate;
  // Balance right after this payment = invoice amount minus all payments up to and including this one.
  const upTo = siblings.slice().reverse().slice(0, siblings.slice().reverse().findIndex((p) => p.id === id) + 1);
  const balanceAfter = invoice ? invoice.amount - upTo.reduce((s, p) => s + p.amount, 0) : 0;

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to={invoice ? `/invoices/${invoice.id}` : "/invoices"}>← Back to invoice {payment.invoice}</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{payment.id} · {payment.date}</span><h1 className="h5">Payment from {payment.customer}</h1></div>
        <div className="p-inline no-print">
          <Badge value="Paid" />
          <button className="p-btn ghost" onClick={() => window.print()}>Print receipt</button>
        </div>
      </div>

      <div className="p-stats no-print">
        <Stat icon="check" tone="green" label="Amount received" value={usd(payment.amount)} sub={`GH₵${Math.round(payment.amount * rate).toLocaleString("en-US")}`} />
        <Stat icon="doc" tone="blue" label="Method" value={payment.method} sub={payment.ref ? `ref ${payment.ref}` : "no reference given"} />
        <Stat icon="clock" tone="orange" label="Balance after this payment" value={usd(balanceAfter)} sub={invoice ? `invoice total ${usd(invoice.amount)}` : ""} />
        <Stat icon="users" tone="navy" label="Recorded by" value={payment.by} sub={payment.date} />
      </div>

      <div className="p-grid">
        <div className="p-col">
          <div className="print-keep">
            <DocSheet
              kind="Receipt" number={payment.id}
              billTo={{ name: payment.customer, email: customer?.email, phone: customer?.phone, location: customer ? `${customer.city}, ${customer.country}` : "" }}
              meta={[["Date received", payment.date], ["Method", payment.method], ["Reference", payment.ref || "-"], ["Invoice", payment.invoice]]}
              lines={[[`Payment for invoice ${payment.invoice}`, payment.amount]]}
              totals={[["Amount received", payment.amount, true], ["Balance remaining on invoice", balanceAfter]]}
              notes="Thank you for your payment. Keep this receipt for your records."
            />
          </div>
        </div>
        <div className="p-col no-print">
          <Card title="Invoice">
            {invoice ? (
              <dl className="p-dl">
                <dt>Invoice</dt><dd><Link className="p-link" to={`/invoices/${invoice.id}`}>{invoice.id}</Link></dd>
                <dt>Status</dt><dd><Badge value={invoice.status} /></dd>
                <dt>Total</dt><dd>{usd(invoice.amount)}</dd>
                <dt>Paid so far</dt><dd>{usd(invoice.paid)}</dd>
                <dt>Balance</dt><dd>{usd(invoice.amount - invoice.paid)}</dd>
                <dt>Order</dt><dd><Link className="p-link" to={`/orders/${invoice.order}`}>{invoice.order}</Link></dd>
              </dl>
            ) : <p className="body">Invoice {payment.invoice} not found.</p>}
          </Card>
          <Card title={`All payments on ${payment.invoice}`}>
            <ul className="p-notes">
              {siblings.map((p) => <li key={p.id}><Link className="p-link" to={`/payments/${p.id}`}>{p.id}</Link> {usd(p.amount)} · {p.method}<small>{p.date}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
