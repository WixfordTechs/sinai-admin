import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as d from "../data/mock.js";
import { loadRows, saveRows } from "../store.js";
import { Badge, Card, Stepper } from "../components/ui.jsx";

const kg = (w) => parseFloat(String(w || "0").replace(/,/g, "")) || 0;
const stamp = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default function ShipmentDetail({ user }) {
  const { id } = useParams();
  const [rows, setRows] = useState(() => loadRows("/shipments", d.shipments));
  const [cargo, setCargo] = useState(() => loadRows("/warehouse", d.warehouse).filter((w) => w.shipment === id));
  const ship = rows.find((s) => s.id === id);

  if (!ship) return <div className="p-body" style={{ paddingTop: 32 }}><p className="body">Shipment not found.</p><Link className="p-link" to="/shipments">← Back to shipments</Link></div>;

  const stage = d.shipmentStages.indexOf(ship.stage);
  const patch = (p) => {
    const next = rows.map((s) => (s.id === id ? { ...s, ...p } : s));
    setRows(next);
    saveRows("/shipments", next);
  };
  const setStage = (s) => {
    patch({ stage: s, log: [...(ship.log || []), { text: `Stage changed to "${s}"`, when: stamp(), by: user.name }] });
    // Once the shipment leaves the warehouse (Dispatched or later), its items are no longer in stock.
    if (d.shipmentStages.indexOf(s) >= d.shipmentStages.indexOf("Dispatched")) {
      const all = loadRows("/warehouse", d.warehouse);
      const next = all.map((w) => (w.shipment === id && w.status === "In stock" ? { ...w, status: "Shipped", log: [...(w.log || []), { text: `Shipped with ${id}`, when: stamp(), by: user.name }] } : w));
      saveRows("/warehouse", next);
      setCargo(next.filter((w) => w.shipment === id));
    }
  };

  return (
    <div className="p-body" style={{ paddingTop: 32 }}>
      <Link className="p-link p-back" to="/shipments">← Back to shipments</Link>
      <div className="p-detail-head">
        <div><span className="eyebrow">{ship.id} · {ship.mode}</span><h1 className="h5">{ship.route}</h1></div>
        <div className="p-inline">
          <select className="p-select" value={ship.stage} onChange={(e) => setStage(e.target.value)}>{d.shipmentStages.map((s) => <option key={s}>{s}</option>)}</select>
          {stage < d.shipmentStages.length - 1 && <button className="p-btn" onClick={() => setStage(d.shipmentStages[stage + 1])}>Next: {d.shipmentStages[stage + 1]}</button>}
        </div>
      </div>

      <Card title="Tracking progress"><Stepper stages={d.shipmentStages} current={stage} /></Card>

      <div className="p-grid">
        <div className="p-col">
          <Card title="Shipment details">
            <dl className="p-dl">
              <dt>Mode</dt><dd>{ship.mode}</dd>
              <dt>Carrier</dt><dd>{ship.carrier || "-"}</dd>
              <dt>Route</dt><dd>{ship.route}</dd>
              <dt>Departs</dt><dd>{ship.etd || "-"}</dd>
              <dt>Container / AWB</dt><dd>{ship.ref}</dd>
              <dt>ETA</dt><dd><input type="date" className="p-select" value={ship.eta} onChange={(e) => patch({ eta: e.target.value })} /></dd>
              <dt>Stage</dt><dd><Badge value={ship.stage} /></dd>
            </dl>
          </Card>
          <Card title={`Cargo (${cargo.length} item${cargo.length === 1 ? "" : "s"}, ${cargo.reduce((s, w) => s + kg(w.weight), 0).toLocaleString("en-US")} kg)`}>
            {cargo.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Item</th><th>Customer</th><th>Weight</th><th>Status</th></tr></thead>
                  <tbody>{cargo.map((w) => <tr key={w.id}><td><Link className="p-link" to={`/warehouse/${w.id}`}>{w.id}</Link> {w.item}</td><td>{w.customer}</td><td>{w.weight}</td><td><Badge value={w.status} /></td></tr>)}</tbody>
                </table>
              </div>
            ) : <p className="body">No warehouse items assigned yet. Assign them from an item page under Consolidate into a shipment.</p>}
          </Card>
        </div>
        <div className="p-col">
          <Card title="History">
            <ul className="p-history">
              <li>Shipment created<small>{ship.mode} · {ship.route}</small></li>
              {(ship.log || []).map((h, i) => <li key={i}>{h.text}<small>{h.when} · {h.by}</small></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
