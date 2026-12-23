import { useState } from "react";
import { Link } from "react-router-dom";
import * as d from "../data/mock";
import { loadRows, saveRows } from "../store";
import { recordPayment } from "../flows";
import { Badge, Card, Head, Stat } from "../components/ui";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
type Receipt = (typeof d.receipts)[number] & { by?: string; reason?: string; checked?: string };

// Customers pay by bank transfer, Zelle or mobile money and upload the receipt in their dashboard.
// Accounts checks it against the bank statement, then verifies (the payment is recorded on the invoice) or rejects it.
export default function PaymentVerification({ user }: { user: { name: string } }) {
  const [rows, setRowsState] = useState<Receipt[]>(() => loadRows("/receipts", d.receipts));
  const [notice, setNotice] = useState("");
  const [rejecting, setRejecting] = useState<Receipt | null>(null);
  const [reason, setReason] = useState("");
  const setRows = (v: Receipt[]) => { setRowsState(v); saveRows("/receipts", v); };
  const today = new Date().toISOString().slice(0, 10);

  const verify = (r: Receipt) => {
    const invoice = loadRows("/invoices", d.invoices).find((i) => i.id === r.invoice);
    if (!invoice) return setNotice(`Invoice ${r.invoice} not found.`);
    const amount = Math.min(r.amount, invoice.amount - invoice.paid);
    if (amount <= 0) return setNotice(`${r.invoice} is already fully paid. Reject this receipt or contact the customer.`);
    const res = recordPayment(invoice, amount, r.method, user.name, r.ref);
    setRows(rows.map((x) => (x.id === r.id ? { ...x, status: "Verified", by: user.name, checked: today } : x)));
    setNotice(`${r.id} verified. ${usd(amount)} recorded on ${r.invoice} (now ${res.status}). The customer is notified.`);
  };
  const reject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejecting || !reason.trim()) return;
    setRows(rows.map((x) => (x.id === rejecting.id ? { ...x, status: "Rejected", by: user.name, reason: reason.trim(), checked: today } : x)));
    setNotice(`${rejecting.id} rejected. The customer is asked to upload a new receipt.`);
    setRejecting(null); setReason("");
  };

  const pending = rows.filter((r) => r.status === "Pending");
  return (
    <>
      <Head title="Payment Verification" text="Receipts uploaded by customers for bank transfer, Zelle and mobile money payments. Check each one against the account statement before verifying." />
      <div className="p-body">
        {notice && <div className="p-alert"><span>{notice}</span><button className="p-link" onClick={() => setNotice("")}>Dismiss</button></div>}
        <div className="p-stats">
          <Stat icon="clock" tone="orange" label="Waiting for verification" value={pending.length} sub={usd(pending.reduce((s, r) => s + r.amount, 0)) + " in total"} />
          <Stat icon="check" tone="green" label="Verified" value={rows.filter((r) => r.status === "Verified").length} sub="recorded on invoices" />
          <Stat icon="alert" tone="red" label="Rejected" value={rows.filter((r) => r.status === "Rejected").length} sub="customer asked to re-upload" />
          <Stat icon="doc" tone="blue" label="Online gateway" value="Next phase" sub="card / mobile money payments confirm automatically" />
        </div>
        <Card title="Customer receipts">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Receipt</th><th>Customer</th><th>Invoice</th><th>Amount</th><th>Method</th><th>Reference</th><th>Submitted</th><th>File</th><th>Status</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.id}</b></td><td>{r.customer}</td>
                    <td><Link className="p-link" to={`/invoices/${r.invoice}`}>{r.invoice}</Link></td>
                    <td>{usd(r.amount)}</td><td>{r.method}</td><td>{r.ref}</td><td>{r.submitted}</td>
                    <td><span className="p-file">📎 {r.file}</span></td>
                    <td><Badge value={r.status} />{r.by && <small>{r.by}{r.reason ? ` · ${r.reason}` : ""}</small>}</td>
                    <td>{r.status === "Pending" && <div className="p-inline"><button className="p-btn sm" onClick={() => verify(r)}>Verify</button><button className="p-btn sm ghost" onClick={() => { setRejecting(r); setReason(""); }}>Reject</button></div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        {rejecting && (
          <Card title={`Reject ${rejecting.id}`}>
            <form onSubmit={reject} style={{ display: "grid", gap: 12 }}>
              <label className="field">Reason (sent to the customer)<input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Amount not found on our bank statement" /></label>
              <div className="p-inline"><button className="p-btn" type="submit">Reject receipt</button><button className="p-btn ghost" type="button" onClick={() => setRejecting(null)}>Cancel</button></div>
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
