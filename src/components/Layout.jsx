import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { sections } from "../sections.js";
import { signOut } from "../auth.js";
import Brand from "./Brand.jsx";
import { searchAll } from "../search.js";

// Public website address. Set VITE_SITE_URL when deploying (e.g. https://sinai-cargowave.vercel.app).
export const SITE_URL = import.meta.env.VITE_SITE_URL || "http://localhost:3000";

const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");

export default function Layout({ user }) {
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const items = sections.filter((s) => s.roles.includes(user.role));
  const { pathname } = useLocation();
  const hits = searchAll(q, items.map((s) => s.path));
  const go = (to) => { setQ(""); nav(to); };
  const isActive = (p) => (p === "/" ? pathname === "/" : pathname.startsWith(p));

  return (
    <div className="portal">
      <aside className={`p-side ${menu ? "open" : ""}`}>
        <Brand />
        <span className="p-side-label">Admin panel</span>
        <nav>
          {items.map((s) => (
            <button key={s.path} type="button" className={isActive(s.path) ? "active" : ""} onClick={() => { nav(s.path); setMenu(false); }}>{s.label}</button>
          ))}
        </nav>
        <div className="p-side-foot">
          <a href={SITE_URL} target="_blank" rel="noreferrer">View website ↗</a>
          <a href="#signout" onClick={(e) => { e.preventDefault(); signOut(); nav("/login"); }}>Sign out</a>
        </div>
      </aside>
      {menu && <div className="p-scrim" onClick={() => setMenu(false)} />}

      <main className="p-main">
        <header className="p-top">
          <button className="p-burger" onClick={() => setMenu(true)} aria-label="Open menu"><i /><i /><i /></button>
          <div className="p-searchwrap">
            <input className="p-search" placeholder="Search customers, requests, orders..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setQ(""); if (e.key === "Enter" && hits[0]) go(hits[0].to); }} />
            {q.trim().length >= 2 && (
              <ul className="p-results">
                {hits.map((h, i) => <li key={i}><button type="button" onClick={() => go(h.to)}><em>{h.kind}</em><b>{h.title}</b><small>{h.sub}</small></button></li>)}
                {!hits.length && <li className="p-noresults">No results for "{q}"</li>}
              </ul>
            )}
          </div>
          <div className="p-user">
            <span className="p-avatar">{initials(user.name)}</span>
            <div><b>{user.name}</b><small>{user.role}</small></div>
          </div>
        </header>
        <p className="p-demo" role="note"><b>Demo preview:</b> all customers, requests, orders and payments here are sample data. Changes are saved in this browser only until the backend is connected.</p>
        <Outlet />
      </main>
    </div>
  );
}
