import { Fragment, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Badge from "../components/Badge";
import { Card, Head, Stat } from "../components/ui";
import { ROWS_KEY, daysSince, getSettings, loadRows, storageFee, withOverdue, CONFIDENTIAL, canSeeCost } from "../store";
import { summaries } from "../summaries";
import * as d from "../data/mock";
import { forms } from "../forms";
import { approveQuotation, createInvoice, recordPayment } from "../flows";

const usd = (n) => "$" + Number(n).toLocaleString("en-US");
const todayStr = () => new Date().toISOString().slice(0, 10);
const dayDiff = (date) => Math.round((new Date(date).getTime() - new Date(todayStr()).getTime()) / 864e5);

// Generic list screen: search + status filter + table + "add" form.
// Rows are kept in localStorage so the demo survives a refresh (the backend replaces this later).
export default function ListPage({ section, user }) {
  const { path, label, columns: allColumns, statusKey, addLabel, link, note } = section;
  const columns = canSeeCost(user) ? allColumns : allColumns.filter(([k]) => !CONFIDENTIAL.includes(k));
  const cfg = forms[path] || {};
  const storeKey = ROWS_KEY + path;

  const [rows, setRows] = useState(() => loadRows(path, section.rows));
  useEffect(() => { localStorage.setItem(storeKey, JSON.stringify(rows)); }, [rows, storeKey]);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState<any>(null);
  const [notice, setNotice] = useState<any>(null);
  const [preview, setPreview] = useState<any>(null);
  useEffect(() => {
    if (!preview) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setPreview(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);
  const [pay, setPay] = useState<any>(null);
  const reload = () => setRows(loadRows(path, section.rows));
  // Opening the form pre-fills every field that has a default (dates, assignee), so required fields are never empty by accident.
  const initialForm = () => { const def = cfg.defaults ? cfg.defaults(user) : {}; return Object.fromEntries((cfg.fields || []).filter((f) => def[f[0]] !== undefined).map((f) => [f[0], def[f[0]]])); };

  // /quotations?new=REQ-1042 opens the add form with the request prefilled.
  useEffect(() => {
    const pre = params.get("new");
    if (pre && cfg.fields) {
      setForm({ ...initialForm(), request: pre, customer: params.get("customer") || "" });
      setParams({}, { replace: true });
    }
  }, [params]); // eslint-disable-line

  const statuses = useMemo(() => ["All", ...new Set<string>(rows.map((r) => r[statusKey]))], [rows, statusKey]);
  const shown = rows.filter(
    (r) => (status === "All" || r[statusKey] === status) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase())
  );

  const setRowStatus = (row, value) => {
    setRows(rows.map((r) => (r === row ? { ...r, [statusKey]: value } : r)));
    // Approving a quotation starts the order (once) and closes the request.
    if (path === "/quotations" && value === "Approved") {
      const { order, created } = approveQuotation(row);
      setNotice(created ? { text: `${row.id} approved. Order ${order.id} created and request ${row.request} marked as converted.`, to: "/orders", link: "View orders" } : { text: `${row.id} approved. Order ${order.id} already exists.`, to: "/orders", link: "View orders" });
    }
  };
  const makeInvoice = (order) => {
    const inv = createInvoice(order);
    reload();
    setNotice({ text: `Invoice ${inv.id} created for ${order.id} (${usd(inv.amount)}, due ${inv.due}).`, to: "/invoices", link: "View invoices" });
  };
  const savePayment = (e) => {
    e.preventDefault();
    const amt = Number(pay.amount);
    if (!(amt > 0) || amt > pay.row.amount - pay.row.paid) return;
    const res = recordPayment(pay.row, amt, pay.method, user?.name || "Staff", pay.ref);
    reload();
    setNotice({ text: `Payment of ${usd(amt)} recorded for ${pay.row.id}. Status: ${res.status}.` });
    setPay(null);
  };

  const save = (e) => {
    e.preventDefault();
    const used = rows.map((r) => Number(String(r[columns[0][0]]).replace(cfg.prefix, ""))).filter(Number.isFinite);
    const next = Math.max(cfg.start, ...used.map((u) => u + 1));
    const row = { [columns[0][0]]: cfg.prefix + next, ...cfg.defaults(user), ...form };
    if (path === "/quotations") {
      // Parts: the customer's item price is purchase cost + margin unless staff typed a price.
      if (row.purchaseCost !== undefined && row.purchaseCost !== "") { row.purchaseCost = Number(row.purchaseCost); row.margin = Number(row.margin || 0); if (row.itemCost === undefined || row.itemCost === "") row.itemCost = row.purchaseCost + row.margin; }
      row.itemCost = Number(row.itemCost || 0); row.shipping = Number(row.shipping || 0); row.fee = Number(row.fee || 0); row.total = row.itemCost + row.shipping + row.fee; }
    if (path === "/requests") row.budget = Number(row.budget || 0);
    if (path === "/warehouse") { row.photos = Number(row.photos || 0); row.free = Number(row.free || 30); }
    if (row.total) row.total = Number(row.total);
    if (row.amount) row.amount = Number(row.amount);
    setRows(path === "/invoices" ? withOverdue([row, ...rows]) : [row, ...rows]);
    setForm(null);
  };

  const cell = (r, [key, , kind]) => {
    if (kind === "badge") {
      return cfg.statusOptions ? (
        <select className="p-select inline" value={r[key]} onChange={(e) => setRowStatus(r, e.target.value)}>
          {cfg.statusOptions.map((s) => <option key={s}>{s}</option>)}
        </select>
      ) : <Badge value={r[key]} />;
    }
    if (kind === "usd") return r[key] === undefined || r[key] === "" || ((key === "budget" || key === "margin") && !Number(r[key])) ? "-" : usd(r[key]);
    if (kind === "tag") return <Badge value={r[key]} />;
    if (kind === "num") return Number(r[key]).toLocaleString("en-US");
    if (kind === "ghs") return "GH₵" + Math.round(r.total * getSettings().rate).toLocaleString("en-US");
    if (kind === "balance") return usd(r.amount - r.paid);
    if (kind === "balanceGhs") return "GH₵" + Math.round((r.amount - r.paid) * getSettings().rate).toLocaleString("en-US");
    if (kind === "dueIn") { if (r.status === "Paid") return "-"; const n = dayDiff(r.due); return <span className={n < 0 ? "p-warn" : ""}>{n < 0 ? `${-n} day(s) overdue` : n === 0 ? "today" : `${n} day(s)`}</span>; }
    if (kind === "etaIn") { if (r.stage === "Delivered") return "-"; const n = dayDiff(r.eta); return <span className={n < 0 ? "p-warn" : ""}>{n < 0 ? `${-n} day(s) late` : n === 0 ? "today" : `${n} day(s)`}</span>; }
    if (kind === "cargo") { const items = loadRows("/warehouse", d.warehouse).filter((w) => w.shipment === r.id); const w = items.reduce((s, x) => s + (parseFloat(String(x.weight).replace(/,/g, "")) || 0), 0); return items.length ? `${items.length} item(s), ${w.toLocaleString("en-US")} kg` : "-"; }
    if (kind === "orderpaid") { const inv = loadRows("/invoices", d.invoices).find((i) => i.id === r.invoice); return inv ? `${Math.round((inv.paid / inv.amount) * 100)}% (${usd(inv.paid)})` : "-"; }
    if (kind === "invoice") return r.invoice ? <b>{r.invoice}</b> : <button className="p-btn ghost sm" onClick={() => makeInvoice(r)}>Create invoice</button>;
    if (kind === "pay") return r.status === "Paid" ? null : <button className="p-btn ghost sm" onClick={() => setPay({ row: r, amount: r.amount - r.paid, method: "Bank transfer", ref: "" })}>Record payment</button>;
    if (kind === "fee") return usd(storageFee(r));
    if (kind === "days") return daysSince(r.received);
    if (kind === "left") { const left = Number(r.free || 30) - daysSince(r.received); return r.status === "Shipped" ? "-" : <span className={left < 7 ? "p-warn" : ""}>{left}</span>; }
    if (key === "shipment" || key === "ref") return r[key] || "-";
    if (key === columns[0][0]) return link ? <Link className="p-link" to={link(r)}>{r[key]}</Link> : <b>{r[key]}</b>;
    return r[key];
  };

  return (
    <>
      <Head
        title={label}
        text={`${rows.length} total`}
        action={addLabel && cfg.fields && <button className="p-btn" onClick={() => setForm(initialForm())}>+ {addLabel}</button>}
      />
      <div className="p-body">
        {note && <div className="p-alert p-internal"><span><b className="p-internal-tag">Confidential</b> {note}</span></div>}
        {notice && <div className="p-alert"><span>{notice.text}</span><span>{notice.to && <Link className="p-link" to={notice.to}>{notice.link} →</Link>} <button className="p-link" onClick={() => setNotice(null)}>Dismiss</button></span></div>}
        {summaries[path] && <div className="p-stats">{summaries[path](rows).map((s) => <Stat key={s.label} {...s} />)}</div>}
        <div className="p-toolbar">
          <label className="field"><input placeholder={`Search ${label.toLowerCase()}...`} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <select className="p-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <Card>
          <div className="table-wrap">
            <table>
              <thead><tr>{columns.map((c) => <th key={c[0]}>{c[1]}</th>)}<th /></tr></thead>
              <tbody>
                {shown.map((r, i) => <tr key={i}>{columns.map((c) => <td key={c[0]}>{cell(r, c)}</td>)}<td><button className="p-btn ghost sm" onClick={() => setPreview(r)}>Preview</button></td></tr>)}
                {!shown.length && <tr><td colSpan={columns.length + 1} className="muted">Nothing found.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {path === "/invoices" && (
        <div style={{ marginTop: 20 }}><Card title="Payment history">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Payment</th><th>Date</th><th>Invoice</th><th>Customer</th><th>Amount</th><th>Method</th><th>Recorded by</th></tr></thead>
              <tbody>
                {loadRows("/payments", []).map((p) => <tr key={p.id}><td><Link className="p-link" to={`/payments/${p.id}`}>{p.id}</Link></td><td>{p.date}</td><td><Link className="p-link" to={`/invoices/${p.invoice}`}>{p.invoice}</Link></td><td>{p.customer}</td><td>{usd(p.amount)}</td><td>{p.method}</td><td>{p.by}</td></tr>)}
                {!loadRows("/payments", []).length && <tr><td colSpan={7} className="muted">No payments recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card></div>
      )}

      {preview && (
        <div className="p-drawer-wrap" onClick={() => setPreview(null)}>
          <aside className="p-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`${label} preview`}>
            <div className="p-card-head">
              <div><span className="eyebrow">{label} preview</span><h3 className="h6" style={{ marginTop: 6 }}>{preview[columns[0][0]]}</h3></div>
              <button type="button" className="p-x" onClick={() => setPreview(null)} aria-label="Close">×</button>
            </div>
            <dl className="p-dl">
              {columns.filter((c) => c[2] !== "pay").map((c) => (
                <Fragment key={c[0]}>
                  <dt>{c[1] || c[0]}</dt>
                  <dd>{c[2] === "badge" ? <Badge value={preview[c[0]]} /> : c[2] === "invoice" ? preview.invoice || "-" : c[0] === columns[0][0] ? <b>{preview[c[0]]}</b> : cell(preview, c)}</dd>
                </Fragment>
              ))}
              {Object.keys(preview).filter((k) => !columns.some((c) => c[0] === k) && ["string", "number"].includes(typeof preview[k])).map((k) => (
                <Fragment key={k}><dt>{k.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase())}</dt><dd>{String(preview[k])}</dd></Fragment>
              ))}
              {(preview.notes || []).length > 0 && <><dt>Notes</dt><dd>{preview.notes.join(" · ")}</dd></>}
              {(preview.log || []).length > 0 && <><dt>Last activity</dt><dd>{preview.log[preview.log.length - 1].text}</dd></>}
            </dl>
            <div className="p-actions">
              {link && <Link className="p-btn" to={link(preview)}>Open full page</Link>}
              <button className="p-btn ghost" onClick={() => setPreview(null)}>Close</button>
            </div>
          </aside>
        </div>
      )}

      {pay && (
        <div className="p-modal-wrap" onClick={() => setPay(null)}>
          <form className="p-modal form" onClick={(e) => e.stopPropagation()} onSubmit={savePayment}>
            <div className="p-card-head"><h3 className="h6">Record payment, {pay.row.id}</h3><button type="button" className="p-x" onClick={() => setPay(null)} aria-label="Close">×</button></div>
            <p className="body">{pay.row.customer} · balance {usd(pay.row.amount - pay.row.paid)}</p>
            <div className="p-form">
              <label className="field">Amount (USD)<input required type="number" min="0.01" step="0.01" max={pay.row.amount - pay.row.paid} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></label>
              <label className="field">Method
                <select value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>{["Bank transfer", "Mobile money", "Card", "Cash"].map((m) => <option key={m}>{m}</option>)}</select>
              </label>
              <label className="field">Reference (optional)<input value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} placeholder="Transfer ID or MoMo number" /></label>
              <div className="p-actions p-end"><button type="button" className="p-btn ghost" onClick={() => setPay(null)}>Cancel</button><button className="p-btn">Save payment</button></div>
            </div>
          </form>
        </div>
      )}

      {form && (
        <div className="p-modal-wrap" onClick={() => setForm(null)}>
          <form className="p-modal form" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="p-card-head"><h3 className="h6">{addLabel}</h3><button type="button" className="p-x" onClick={() => setForm(null)} aria-label="Close">×</button></div>
            <div className="p-form">
              {cfg.fields.filter(([key]) => canSeeCost(user) || !CONFIDENTIAL.includes(key)).map(([key, lbl, type, opts]) => (
                <label key={key} className="field">{lbl}
                  {type === "select" ? (
                    <select required value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
                      <option value="" disabled>Choose...</option>
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input required type={type} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  )}
                </label>
              ))}
              <div className="p-actions p-end">
                <button type="button" className="p-btn ghost" onClick={() => setForm(null)}>Cancel</button>
                <button className="p-btn">Save</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

