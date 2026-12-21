import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock.js";
import { loadRows, saveRows } from "../store.js";
import { Badge, Card, Stat } from "../components/ui.jsx";

const QUICK = [
  ["Received", "Thanks for your message. We have received it and will come back to you shortly."],
  ["Quote ready", "Your quotation is ready. You can review and approve it in your customer portal."],
  ["Need photos", "We will send the photos from the warehouse today."],
  ["Payment", "Please pay using the details on your invoice, and send us the reference number."],
];

// Conversation page: full thread, reply box with quick replies, assign, priority, status and the linked record.
export default function MessageDetail({ user }) {
  const { id } = useParams();
  const [rows, setRows] = useState(() => loadRows("/messages", d.messages));
  const m = rows.find((r) => r.id === id);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  if (!m) return <div className="p-body"><p className="body">Conversation not found.</p><Link className="p-link" to="/messages">← Back to messages</Link></div>;

  const customer = loadRows("/customers", d.customers).find((c) => c.name === m.customer);
  const thread = m.thread || [{ who: m.customer, from: "customer", text: m.last, when: m.when }];
  const notes = m.notes || [];
  const log = m.log || [];
  const others = rows.filter((r) => r.customer === m.customer && r.id !== m.id);

  // Linked record: request, order, invoice or shipment, taken from the "About" reference.
  const ref = m.about || "";
  const linkTo = ref.startsWith("REQ-") ? `/requests/${ref}` : ref.startsWith("ORD-") ? `/orders/${ref}` : ref.startsWith("INV-") ? `/invoices/${ref}` : ref.startsWith("SHP-") ? `/shipments/${ref}` : null;

  const patch = (p) => {
    const next = rows.map((r) => (r.id === id ? { ...r, ...p } : r));
    setRows(next);
    saveRows("/messages", next);
  };
  const entry = (what) => ({ what, when: "just now", by: user.name });
  const reply = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    patch({ thread: [...thread, { who: user.name, from: "team", text: text.trim(), when: "just now" }], last: text.trim(), when: "just now", count: thread.length + 1, status: "Read", log: [...log, entry(`Replied via ${m.channel}`)] });
    setText("");
  };
  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    patch({ notes: [...notes, note.trim()] });
    setNote("");
  };
  const setStatus = (s) => patch({ status: s, log: [...log, entry(`Marked ${s}`)] });

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/messages">← Back to messages</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{m.id} · {m.channel} · {m.topic || "Conversation"}</span><h1 className="h5">{m.customer}</h1></div>
        <div className="p-inline">
          <Badge value={m.status} />
          {m.status !== "Resolved" ? <button className="p-btn" onClick={() => setStatus("Resolved")}>Mark resolved</button> : <button className="p-btn ghost" onClick={() => setStatus("Read")}>Reopen</button>}
          {m.status === "Read" && <button className="p-btn ghost" onClick={() => setStatus("Unread")}>Mark unread</button>}
        </div>
      </div>

      <div className="p-stats compact">
        <Stat icon="chat" tone="blue" label="Messages" value={thread.length} sub={`last ${m.when}`} />
        <Stat icon="alert" tone={m.priority === "High" ? "red" : "navy"} label="Priority" value={m.priority || "Normal"} sub={m.status === "Resolved" ? "resolved" : "open"} />
        <Stat icon="inbox" tone="green" label="Channel" value={m.channel} sub={m.channel === "WhatsApp" ? "reply on WhatsApp" : m.channel === "Email" ? "reply by email" : "reply in portal"} />
        <Stat icon="users" tone="navy" label="Assigned to" value={m.assignee} sub={`about ${m.about}`} />
      </div>

      <div className="p-2col">
        <div className="p-col">
          <Card title={`Conversation with ${m.customer}`}>
            <ul className="p-thread">
              {thread.map((t, i) => <li key={i} className={t.from === "team" ? "you" : "team"}><small>{t.who} · {t.when}</small><p>{t.text}</p></li>)}
            </ul>
            <form onSubmit={reply} style={{ marginTop: 14 }}>
              <div className="p-inline" style={{ flexWrap: "wrap", marginBottom: 8 }}>
                {QUICK.map(([l, t]) => <button type="button" key={l} className="p-btn ghost" onClick={() => setText(t)}>{l}</button>)}
              </div>
              <label className="field"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply via ${m.channel}...`} /></label>
              <button className="p-btn" style={{ marginTop: 8 }}>Send reply</button>
            </form>
          </Card>
          <Card title="Internal notes">
            <ul className="p-notes">{notes.map((n, i) => <li key={i}>{n}</li>)}{!notes.length && <li className="muted">No notes yet.</li>}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only staff can see this..." /></label>
              <button className="p-btn ghost">Add note</button>
            </form>
          </Card>
        </div>

        <div className="p-col">
          <Card title="Manage">
            <label className="field"><span>Assigned to</span>
              <select value={m.assignee} onChange={(e) => patch({ assignee: e.target.value, log: [...log, entry(`Assigned to ${e.target.value}`)] })}>
                {[...new Set([m.assignee, ...d.staff.map((s) => s.name)])].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="field"><span>Priority</span>
              <select value={m.priority || "Normal"} onChange={(e) => patch({ priority: e.target.value, log: [...log, entry(`Priority set to ${e.target.value}`)] })}>
                {["High", "Normal", "Low"].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
          </Card>
          <Card title="Customer">
            {customer ? (
              <dl className="p-dl">
                <dt>Name</dt><dd><Link className="p-link" to={`/customers/${customer.id}`}>{customer.name}</Link></dd>
                <dt>Email</dt><dd>{customer.email}</dd>
                <dt>Phone</dt><dd>{customer.phone}</dd>
                <dt>City</dt><dd>{customer.city}, {customer.country}</dd>
                <dt>Orders</dt><dd>{customer.orders}</dd>
              </dl>
            ) : <p className="body">No customer record for {m.customer}.</p>}
          </Card>
          <Card title="Linked record">
            {linkTo ? <p className="body">This conversation is about <Link className="p-link" to={linkTo}>{ref}</Link>.</p> : <p className="body">General question, not linked to a request or order.</p>}
            {others.length > 0 && <>
              <p className="small" style={{ marginTop: 10 }}>Other conversations with this customer</p>
              <ul className="p-notes">{others.map((o) => <li key={o.id}><Link className="p-link" to={`/messages/${o.id}`}>{o.id}</Link> · {o.about}<small>{o.last} · {o.when}</small></li>)}</ul>
            </>}
          </Card>
          <Card title="History">
            <ul className="p-notes">
              {log.map((l, i) => <li key={i}>{l.what}<small>{l.when} · {l.by}</small></li>)}
              <li>Conversation started<small>{thread[0].when} · {thread[0].who}</small></li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
