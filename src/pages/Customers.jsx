import { useState } from "react";
import { Link } from "react-router-dom";
import * as d from "../data/mock.js";
import { loadRows, saveRows } from "../store.js";
import { Badge, Card, Head, Stat } from "../components/ui.jsx";

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");

export default function Customers() {
  const [list, setListState] = useState(() => loadRows("/customers", d.customers));
  const [q, setQ] = useState("");
  const setList = (v) => { setListState(v); saveRows("/customers", v); };

  const orders = loadRows("/orders", d.orders);
  const invoices = loadRows("/invoices", d.invoices);
  const requests = loadRows("/requests", d.requests);
  const money = (name) => {
    const mine = invoices.filter((i) => i.customer === name);
    return { billed: mine.reduce((s, i) => s + i.amount, 0), owed: mine.reduce((s, i) => s + i.amount - i.paid, 0) };
  };

  // Sign-up flow: customer registers on the website → "Pending activation" until they click the email link
  // (or staff activate the account here) → "Active". Active accounts can be suspended and reactivated.
  const toggle = (c) => setList(list.map((x) => (x.id === c.id ? { ...x, status: x.status === "Active" ? "Suspended" : "Active" } : x)));
  const pending = list.filter((c) => c.status === "Pending activation").length;

  const shown = list.filter((c) => JSON.stringify(c).toLowerCase().includes(q.toLowerCase()));
  const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);

  return (
    <>
      <Head title="Customers" text="Customers sign up on the website and activate their account from the email link we send. Here you can activate pending accounts, and suspend or reactivate accounts." />
      <div className="p-body">
        <div className="p-stats">
          <Stat icon="users" tone="blue" label="Customers" value={list.length} sub={`${list.filter((c) => c.status === "Active").length} active, ${pending} pending activation, ${list.filter((c) => c.status === "Suspended").length} suspended`} />
          <Stat icon="clock" tone="orange" label="New this month" value={list.filter((c) => c.joined >= new Date().toISOString().slice(0, 8) + "01").length} sub="joined since the 1st" />
          <Stat icon="doc" tone="teal" label="Total billed" value={usd(totalBilled)} sub={`${usd(totalBilled / (list.filter((c) => c.status === "Active").length || 1))} per active customer`} />
          <Stat icon="inbox" tone="navy" label="Requests per customer" value={(requests.length / (list.length || 1)).toFixed(1)} sub={`${requests.length} requests, ${orders.length} orders`} />
        </div>

        <div className="p-toolbar"><label className="field"><input placeholder="Search customers..." value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
        <Card title="All customers">
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Location</th><th>Joined</th><th>Requests</th><th>Orders</th><th>Total billed</th><th>Owes</th><th>Status</th><th /></tr></thead>
              <tbody>
                {shown.map((c) => {
                  const m = money(c.name);
                  return (
                    <tr key={c.id}>
                      <td><b>{c.id}</b></td>
                      <td><Link className="p-link" to={`/customers/${c.id}`}>{c.name}</Link></td>
                      <td>{c.email}</td><td>{c.phone}</td><td>{c.city}, {c.country}</td><td>{c.joined}</td>
                      <td>{requests.filter((r) => r.customer === c.name).length}</td>
                      <td>{orders.filter((o) => o.customer === c.name).length}</td>
                      <td>{usd(m.billed)}</td><td className={m.owed > 0 ? "p-warn" : ""}>{usd(m.owed)}</td>
                      <td><Badge value={c.status} /></td>
                      <td><button className={`p-btn sm ${c.status === "Pending activation" ? "" : "ghost"}`} onClick={() => toggle(c)}>{c.status === "Active" ? "Suspend" : c.status === "Pending activation" ? "Activate now" : "Reactivate"}</button></td>
                    </tr>
                  );
                })}
                {!shown.length && <tr><td colSpan={12} className="muted">No customers match.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
