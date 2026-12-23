import { useState } from "react";
import * as d from "../data/mock";
import { getSettings, saveSettings, loadRows, saveRows } from "../store";
import { sections } from "../sections";
import { Badge, Card, Head } from "../components/ui";

const ROLES = ["Super Admin", "Sales", "Warehouse", "Accounts"];
const NOTIFY = [["newRequest", "New customer request arrives"], ["quoteApproved", "Customer approves a quotation"], ["paymentReceived", "A payment is recorded"], ["shipmentStage", "A shipment changes stage"], ["storageEnding", "An item's free storage is ending"]];
const METHODS = [["bank", "Bank transfer"], ["momo", "Mobile money"], ["card", "Card (Paystack / Flutterwave)"], ["cash", "Cash at the office"]];

export default function Settings() {
  const [s, setS] = useState(getSettings);
  const [saved, setSaved] = useState("");
  const [team, setTeamState] = useState(() => loadRows("/staff", d.staff));
  const [newStaff, setNewStaff] = useState({ name: "", email: "", role: "Sales" });
  const setTeam = (v, label) => { setTeamState(v); saveRows("/staff", v); setSaved(label); };
  const addStaff = (e) => {
    e.preventDefault();
    if (!newStaff.name.trim() || !newStaff.email.includes("@")) return;
    const n = Math.max(0, ...team.map((m) => Number(String(m.id).replace("S-", "")) || 0)) + 1;
    setTeam([...team, { id: `S-${n}`, ...newStaff, lastLogin: "Invite sent", status: "Active" }], `Staff (invite sent to ${newStaff.email})`);
    setNewStaff({ name: "", email: "", role: "Sales" });
  };
  const set = (patch, label) => { const next = { ...s, ...patch }; setS(next); saveSettings(next); setSaved(label); };
  const text = (group, key, label, type = "text") => (
    <label className="field">{label}
      <input type={type} value={s[group][key]} onChange={(e) => setS({ ...s, [group]: { ...s[group], [key]: e.target.value } })} />
    </label>
  );

  return (
    <>
      <Head title="Settings" text="Company details, rates, notifications, payments and staff." />
      <div className="p-body">
        {saved && <div className="p-alert"><span>{saved} saved.</span><button className="p-link" onClick={() => setSaved("")}>Dismiss</button></div>}

        <div className="p-2grid">
          <Card title="Company profile" action={<button className="p-btn sm" onClick={() => set({}, "Company profile")}>Save</button>}>
            <p className="p-card-sub">Shown on quotations, invoices and the customer portal.</p>
            <div className="p-form">
              {text("company", "name", "Company name")}
              {text("company", "email", "Support email", "email")}
              <div className="p-2col">{text("company", "phoneUsa", "USA phone")}{text("company", "phoneGhana", "Ghana phone")}</div>
              <div className="p-2col">{text("company", "whatsappUsa", "USA WhatsApp (digits only)")}{text("company", "whatsappGhana", "Ghana WhatsApp (digits only)")}</div>
              {text("company", "addressUsa", "USA office address")}
              {text("company", "addressGhana", "Ghana office address")}
            </div>
          </Card>

          <div className="p-col">
            <Card title="Rates">
              <div className="p-form">
                <div className="p-inline">
                  <span>1 USD =</span>
                  <label className="field"><input type="number" step="0.01" value={s.rate} onChange={(e) => setS({ ...s, rate: Number(e.target.value) })} /></label>
                  <span>GHS</span>
                </div>
                <div className="p-inline">
                  <span>Storage fee USD</span>
                  <label className="field"><input type="number" step="0.5" min="0" value={s.storageFeePerDay} onChange={(e) => setS({ ...s, storageFeePerDay: Number(e.target.value) })} /></label>
                  <span>per day after free days</span>
                </div>
                <p className="small">The storage fee is a placeholder until the real rate is confirmed.</p>
                <button className="p-btn" onClick={() => set({}, "Rates")}>Save rates</button>
              </div>
            </Card>

            <Card title="Payment methods customers can use">
              {METHODS.map(([k, label]) => (
                <label key={k} className="check"><input type="checkbox" checked={s.methods[k]} onChange={(e) => set({ methods: { ...s.methods, [k]: e.target.checked } }, "Payment methods")} /> {label}</label>
              ))}
            </Card>
          </div>
        </div>

        <div className="p-2grid">
          <Card title="Email notifications to the team">
            {NOTIFY.map(([k, label]) => (
              <label key={k} className="check"><input type="checkbox" checked={s.notify[k]} onChange={(e) => set({ notify: { ...s.notify, [k]: e.target.checked } }, "Notifications")} /> {label}</label>
            ))}
          </Card>
          <Card title="Integrations">
            <ul className="p-notes">
              <li>Payment gateway (Paystack / Flutterwave) <Badge value="Draft" /></li>
              <li>Email delivery <Badge value="Draft" /></li>
              <li>WhatsApp notifications <Badge value="Draft" /></li>
              <li>Database (MongoDB) <Badge value="Draft" /></li>
            </ul>
            <p className="small">These connect when the backend is built.</p>
          </Card>
        </div>

        <Card title="Staff accounts">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last login</th><th>Status</th><th /></tr></thead>
              <tbody>{team.map((m) => (
                <tr key={m.id}>
                  <td><b>{m.name}</b></td><td>{m.email}</td>
                  <td>{m.id === "S-1" ? m.role : <select className="p-select" value={m.role} onChange={(e) => setTeam(team.map((x) => (x.id === m.id ? { ...x, role: e.target.value } : x)), `Role for ${m.name}`)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>}</td>
                  <td>{m.lastLogin}</td><td><Badge value={m.status} /></td>
                  <td>{m.id !== "S-1" && <button className="p-btn sm ghost" onClick={() => setTeam(team.map((x) => (x.id === m.id ? { ...x, status: x.status === "Active" ? "Deactivated" : "Active" } : x)), `Access for ${m.name}`)}>{m.status === "Active" ? "Deactivate" : "Reactivate"}</button>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <form className="p-inline" style={{ marginTop: 16 }} onSubmit={addStaff}>
            <label className="field">Name<input value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} /></label>
            <label className="field">Email<input type="email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} /></label>
            <label className="field">Role<select value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
            <button className="p-btn" type="submit">+ Add staff</button>
          </form>
          <p className="small" style={{ marginTop: 8 }}>New staff get an email invite to set their password (connects with the backend).</p>
        </Card>

        <Card title="What each role can open">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Section</th>{ROLES.map((r) => <th key={r}>{r}</th>)}</tr></thead>
              <tbody>{sections.map((sec) => <tr key={sec.path}><td><b>{sec.label}</b></td>{ROLES.map((r) => <td key={r}>{sec.roles.includes(r) ? "Yes" : "-"}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </Card>

        <Card title="Activity log">
          <ul className="p-notes">{d.activity.map((a, i) => <li key={i}><b>{a.who}</b> {a.what}<small>{a.when}</small></li>)}</ul>
        </Card>
      </div>
    </>
  );
}
