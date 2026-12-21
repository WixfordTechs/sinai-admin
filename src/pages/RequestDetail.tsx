import { Fragment, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as d from "../data/mock";
import { loadRows, saveRows } from "../store";
import { Badge, Card } from "../components/ui";

export default function RequestDetail({ user }) {
  const { id } = useParams();
  const nav = useNavigate();
  // Look in the saved list first so requests added in the panel can be opened too.
  const [rows, setRows] = useState(() => loadRows("/requests", d.requests));
  const req = rows.find((r) => r.id === id);
  const extra = (d.requestDetail as Record<string, any>)[id ?? ""] || { fields: [], history: [], messages: [], files: [] };
  // Auto parts: Sinai sources and buys every part, so customers give no budget or supplier link.
  const isParts = req?.type === "Parts";
  const detail = {
    ...extra,
    fields: [
      ["Request", req?.title || "-"], ["Type", req?.type || "-"], ...(isParts ? [] : [["Customer budget", req?.budget ? "$" + Number(req.budget).toLocaleString("en-US") : "-"]]),
      ["Destination", req?.destination || "-"], ["Priority", req?.priority || "-"], ["Arrived via", req?.source || "-"], ["Assigned to", req?.assignee || "-"], ["Submitted", req?.date || "-"],
      ...extra.fields,
    ],
  };
  const customer = loadRows("/customers", d.customers).find((c) => c.name === req?.customer);
  const convos = loadRows("/messages", d.messages).filter((m) => m.about === id);
  const quotes = loadRows("/quotations", d.quotations).filter((q) => q.request === id);
  const linkedOrders = loadRows("/orders", d.orders).filter((o) => quotes.some((q) => q.id === o.quotation));
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  // Status, history, chat and notes are saved on the request row, so the list page and dashboard see them too.
  const status = req?.status;
  const history = req?.history ?? detail.history;
  const msgs = req?.msgs ?? detail.messages;
  const notes = req?.notes ?? [];
  const patch = (p) => {
    const next = rows.map((r) => (r.id === id ? { ...r, ...p } : r));
    setRows(next);
    saveRows("/requests", next);
  };

  if (!req) return <div className="p-body"><p className="body">Request not found.</p><Link className="p-link" to="/requests">← Back to requests</Link></div>;

  const changeStatus = (s) => patch({ status: s, history: [...history, { status: s, when: "just now", by: user.name }] });
  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    patch({ msgs: [...msgs, { from: "team", who: user.name, text, when: "now" }] });
    setText("");
  };
  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    patch({ notes: [...notes, note] });
    setNote("");
  };
  const step = d.requestFlow.indexOf(status);
  const files = extra.files || [];
  const fit = req.fitment || {};

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/requests">← Back to requests</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{req.id} · {req.type}</span><h1 className="h5">{req.title}</h1></div>
        <div className="p-inline">
          <select className="p-select" value={status} onChange={(e) => changeStatus(e.target.value)}>
            {d.requestFlow.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="p-btn" onClick={() => nav(`/quotations?new=${req.id}&customer=${encodeURIComponent(req.customer)}`)}>Create quotation</button>
        </div>
      </div>

      <Card title="Progress">
        <ol className="p-steps" style={{ "--cols": d.requestFlow.length } as React.CSSProperties}>
          {d.requestFlow.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "current" : ""}><i />{s}</li>)}
        </ol>
      </Card>

      <div className="p-grid">
        <div className="p-col">
          <Card title="Request details">
            <div className="p-inline">
              <label className="field">Assigned to
                <select value={req.assignee} onChange={(e) => patch({ assignee: e.target.value, history: [...history, { status: `Assigned to ${e.target.value}`, when: "just now", by: user.name }] })}>
                  {[...new Set([req.assignee, ...d.staff.map((s) => s.name)])].map((n) => <option key={n}>{n}</option>)}
                </select>
              </label>
              <label className="field">Priority
                <select value={req.priority || "Normal"} onChange={(e) => patch({ priority: e.target.value })}>{["High", "Normal", "Low"].map((n) => <option key={n}>{n}</option>)}</select>
              </label>
            </div>
            <dl className="p-dl">{detail.fields.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
          </Card>
          <Card title={`Customer attachments (${files.length})`}>
            {files.length ? (
              <ul className="p-files">{files.map((f) => <li key={f}><span>📎 {f}</span><button type="button" className="p-link small" onClick={() => alert("File preview and download work once the backend stores uploads.")}>Open</button></li>)}</ul>
            ) : <p className="body">The customer did not attach any photos or documents.</p>}
          </Card>
          {isParts && (
            <Card title="Compatibility check" className="p-internal">
              <span className="p-internal-tag">Staff only</span>
              <p className="small">Verify the part against the customer's VIN before you create the quotation.</p>
              <label className="check" style={{ margin: "10px 0" }}>
                <input type="checkbox" checked={!!fit.ok} onChange={(e) => patch({ fitment: { ...fit, ok: e.target.checked, by: user.name }, history: [...history, { status: e.target.checked ? "Fitment verified against VIN" : "Fitment check reopened", when: "just now", by: user.name }] })} />
                Part fits the customer's VIN
              </label>
              <label className="field">Fitment note (OEM number, interchange, etc.)
                <input defaultValue={fit.note || ""} onBlur={(e) => e.target.value !== (fit.note || "") && patch({ fitment: { ...fit, note: e.target.value } })} placeholder="e.g. OEM 86511-F2000 confirmed for this VIN" />
              </label>
              {fit.ok && <p className="small" style={{ marginTop: 8 }}>✓ Verified by {fit.by}</p>}
            </Card>
          )}
          <Card title="Customer">
            {customer ? (
              <dl className="p-dl">
                <dt>Name</dt><dd><Link className="p-link" to={`/customers/${customer.id}`}>{customer.name}</Link></dd>
                <dt>Email</dt><dd>{customer.email}</dd>
                <dt>Phone</dt><dd>{customer.phone}</dd>
                <dt>Location</dt><dd>{customer.city}, {customer.country}</dd>
                <dt>Customer since</dt><dd>{customer.joined}</dd>
              </dl>
            ) : <p className="body">No customer profile found for {req.customer}.</p>}
          </Card>
          <Card title="Quotations and orders">
            {quotes.length || linkedOrders.length ? (
              <ul className="p-notes">
                {quotes.map((q) => <li key={q.id}><Link className="p-link" to="/quotations">{q.id}</Link> ${Number(q.total).toLocaleString("en-US")}<small>{q.status} · valid until {q.expires}</small></li>)}
                {linkedOrders.map((o) => <li key={o.id}><Link className="p-link" to={`/orders/${o.id}`}>{o.id}</Link> {o.item}<small>{o.stage}</small></li>)}
              </ul>
            ) : <p className="body">No quotation yet. Use Create quotation above.</p>}
          </Card>
          <Card title="Customer messages">
            {convos.length ? <ul className="p-notes">{convos.map((m) => <li key={m.id}><b>{m.channel}</b> · {m.count} message(s)<small>{m.last} · {m.when}</small></li>)}</ul> : <p className="body">No other conversations about this request.</p>}
          </Card>
          <Card title="Status history">
            <ul className="p-history">
              {history.map((h, i) => <li key={i}><Badge value={h.status} /><small>{h.when} · {h.by}</small></li>)}
              {!history.length && <li className="muted">No changes yet.</li>}
            </ul>
          </Card>
        </div>

        <div className="p-col">
          <Card title={`Chat with ${req.customer}`}>
            <ul className="p-thread">
              {msgs.map((m, i) => <li key={i} className={m.from === "team" ? "you" : "team"}><small>{m.who} · {m.when}</small><p>{m.text}</p></li>)}
              {!msgs.length && <li className="muted">No messages yet.</li>}
            </ul>
            <form className="p-inline" onSubmit={send}>
              <label className="field"><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write to the customer..." /></label>
              <button className="p-btn">Send</button>
            </form>
          </Card>
          <Card title="Internal notes">
            <p className="small">Only staff can see these.</p>
            <ul className="p-notes">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a private note..." /></label>
              <button className="p-btn ghost">Add</button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
