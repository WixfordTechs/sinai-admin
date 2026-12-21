import { Link } from "react-router-dom";
import Badge from "./Badge";
export { Badge };

import type { CSSProperties, ReactNode } from "react";

export function Head({ title, text, action }: { title: ReactNode; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="p-head">
      <div><h1 className="h4">{title}</h1>{text && <p className="body">{text}</p>}</div>
      {action}
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={`p-card ${className}`}>
      {(title || action) && <div className="p-card-head"><h3 className="h6">{title}</h3>{action}</div>}
      {children}
    </div>
  );
}

const ICONS = {
  money: "M12 2v20M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.6 7 6.5 9 9.5 12 10.5s5 1.5 5 4-2.2 4-5 4-5-1.1-5-3",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z",
  check: "M20 6L9 17l-5-5",
  clock: "M12 6v6l4 2M22 12a10 10 0 11-20 0 10 10 0 0120 0z",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3.3 7.5L12 12.5l8.7-5M12 22v-9.5",
  truck: "M1 4h13v12H1zM14 8h4l4 4v4h-8zM6 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
  users: "M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8",
  doc: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h5",
  chat: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  warehouse: "M22 8.4V20a2 2 0 01-2 2H4a2 2 0 01-2-2V8.4L12 3zM6 22V10h12v12M9 14h6",
  alert: "M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0zM12 9v4M12 17h.01",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 100-6 3 3 0 000 6z",
  scale: "M12 3v18M5 7l-3 7a4 4 0 006 0zM19 7l-3 7a4 4 0 006 0zM6 7h12",
  plane: "M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z",
};

export const Icon = ({ name }: { name: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] || ICONS.box} /></svg>
);

// Stat card: label + icon tile, big number, small note. Pass "to" to make the whole card a link.
export function Stat({ label, value, sub, icon, tone = "navy", to }: { label: ReactNode; value: ReactNode; sub?: ReactNode; icon: string; tone?: string; to?: string }) {
  const body = (
    <>
      <div className="p-stat-top"><span>{label}</span>{icon && <em className={`p-ico ${tone}`}><Icon name={icon} /></em>}</div>
      <strong>{value}</strong>
      {sub && <small>{sub}</small>}
    </>
  );
  return to ? <Link to={to} className="p-stat p-stat-link">{body}</Link> : <div className="p-stat">{body}</div>;
}

export function Stepper({ stages, current }: { stages: string[]; current: number }) {
  return (
    <ol className="p-steps" style={{ "--cols": stages.length } as CSSProperties}>
      {stages.map((s, i) => <li key={s} className={i < current ? "done" : i === current ? "current" : ""}><i />{s}</li>)}
    </ol>
  );
}
