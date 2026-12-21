import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock.js";
import { daysSince, getSettings, loadRows, saveRows, storageFee } from "../store.js";
import { Badge, Card } from "../components/ui.jsx";

const usd = (n) => "$" + Number(n).toLocaleString("en-US");
const CHECKS = [["photos", "Photos taken"], ["weight", "Weight and size checked"], ["damage", "Checked for damage"], ["papers", "Documents received (title / invoice)"]];

export default function WarehouseDetail({ user }) {
  const { id } = useParams();
  const [items, setItems] = useState(() => loadRows("/warehouse", d.warehouse));
  const shipments = loadRows("/shipments", d.shipments);
  const item = items.find((w) => w.id === id);

  const [pick, setPick] = useState([]);
  const [ship, setShip] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  if (!item) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Item not found.</p><Link className="p-link" to="/warehouse">← Back to warehouse</Link></div>;

  // Write every change to the saved list so the list page and dashboard stay in sync.
  const update = (ids, patch) => {
    const next = items.map((w) => (ids.includes(w.id) ? { ...w, ...patch } : w));
    setItems(next);
    saveRows("/warehouse", next);
  };
  const log = (text) => ({ log: [...(item.log || []), { text, when: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }), by: user.name }] });

  const days = daysSince(item.received);
  const free = Number(item.free || 30);
  const left = free - days;
  const fee = storageFee(item);
  const checks = item.checks || {};
  const siblings = items.filter((w) => w.customer === item.customer && w.id !== item.id && w.status === "In stock");
  const openShipments = shipments.filter((s) => s.stage === "Received" || s.stage === "Warehouse Processing" || s.stage === "Dispatched");

  const consolidate = () => {
    if (!ship) return;
    const ids = [item.id, ...pick];
    const next = items.map((x) => (ids.includes(x.id) ? { ...x, shipment: ship, ...(x.id === item.id ? log(`Added to ${ship} with ${pick.length} other item(s)`) : {}) } : x));
    setItems(next);
    saveRows("/warehouse", next);
    setMsg(`${ids.length} item(s) assigned to ${ship}.`);
    setPick([]);
  };
  const toggleCheck = (k) => update([item.id], { checks: { ...checks, [k]: !checks[k] } });
  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    update([item.id], { notes: [...(item.notes || []), note] });
    setNote("");
  };
  const markShipped = () => update([item.id], { status: "Shipped", ...log("Marked as shipped") });

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/warehouse">← Back to warehouse</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{item.id} · {item.category}</span><h1 className="h5">{item.item}</h1></div>
        <div className="p-inline">
          <Badge value={item.status} />
          {item.status === "In stock" && <button className="p-btn" onClick={markShipped}>Mark as shipped</button>}
        </div>
      </div>

      <div className="p-stats">
        <div className="p-stat"><span>Days stored</span><strong>{days}</strong><small>since {item.received}</small></div>
        <div className="p-stat"><span>Free days left</span><strong className={left < 7 && item.status !== "Shipped" ? "p-warn" : ""}>{item.status === "Shipped" ? "-" : left}</strong><small>{free} free days</small></div>
        <div className="p-stat"><span>Storage fee</span><strong>{usd(fee)}</strong><small>{usd(getSettings().storageFeePerDay)} per day after free days</small></div>
        <div className="p-stat"><span>Shipment</span><strong>{item.shipment || "-"}</strong><small>{item.shipment ? "assigned" : "not assigned yet"}</small></div>
      </div>

      <div className="p-grid">
        <div className="p-col">
          <Card title="Item details">
            <dl className="p-dl">
              <dt>Customer</dt><dd>{item.customer}</dd>
              <dt>Category</dt><dd>{item.category}</dd>
              <dt>VIN / Tracking no.</dt><dd>{item.ref || "-"}</dd>
              <dt>Weight</dt><dd>{item.weight}</dd>
              <dt>Dimensions</dt><dd>{item.dims || "-"}</dd>
              <dt>Storage location</dt><dd>{item.location || "-"}</dd>
              <dt>Condition</dt><dd>{item.condition}</dd>
              <dt>Received</dt><dd>{item.received}</dd>
            </dl>
          </Card>

          <Card title={`Photos (${item.photos || 0})`}>
            <div className="p-thumbs">
              {Array.from({ length: Math.min(item.photos || 0, 8) }).map((_, i) => <button key={i} type="button" tabIndex={-1} aria-label={`Photo ${i + 1}`} />)}
            </div>
            <p className="small">Real photo upload comes with the backend. The customer will see these in their portal.</p>
          </Card>

          <Card title="Inspection checklist">
            {CHECKS.map(([k, label]) => (
              <label key={k} className="check"><input type="checkbox" checked={!!checks[k]} onChange={() => toggleCheck(k)} /> {label}</label>
            ))}
          </Card>
        </div>

        <div className="p-col">
          <Card title="Consolidate into a shipment">
            <p className="body">Combine this customer's items into one shipment to save on freight.</p>
            {item.status !== "In stock" ? <p className="small">Only items in stock can be consolidated.</p> : (
              <>
                <p className="p-lbl">Other in-stock items for {item.customer}</p>
                {siblings.map((w) => (
                  <label key={w.id} className="check">
                    <input type="checkbox" checked={pick.includes(w.id)} onChange={() => setPick(pick.includes(w.id) ? pick.filter((x) => x !== w.id) : [...pick, w.id])} />
                    {w.item} ({w.weight})
                  </label>
                ))}
                {!siblings.length && <p className="small">No other items waiting for this customer.</p>}
                <label className="field">Shipment
                  <select value={ship} onChange={(e) => setShip(e.target.value)}>
                    <option value="">Choose a shipment...</option>
                    {openShipments.map((s) => <option key={s.id} value={s.id}>{s.id} · {s.route} · ETA {s.eta}</option>)}
                  </select>
                </label>
                <button className="p-btn" disabled={!ship} onClick={consolidate}>Assign {1 + pick.length} item(s) to shipment</button>
                {msg && <p className="p-ok">{msg}</p>}
              </>
            )}
          </Card>

          <Card title="Notes">
            <ul className="p-notes">{(item.notes || []).map((n, i) => <li key={i}>{n}</li>)}</ul>
            <form className="p-inline" onSubmit={addNote}>
              <label className="field"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (e.g. scratch on left door)..." /></label>
              <button className="p-btn ghost">Add</button>
            </form>
          </Card>

          <Card title="History">
            <ul className="p-history">
              <li>Checked in<small>{item.received}</small></li>
              {(item.log || []).map((h, i) => <li key={i}>{h.text}<small>{h.when} · {h.by}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
