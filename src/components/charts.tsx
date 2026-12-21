import { useState } from "react";
import { Link } from "react-router-dom";

// Dependency-free SVG/HTML charts. Colours come from CSS variables (--v1..--v4) defined in styles.css.
// Every chart has a hover tooltip, a legend or direct labels, and a table view or value labels, so nothing relies on colour alone.

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const short = (n) => (n >= 1000 ? "$" + +(n / 1000).toFixed(1) + "k" : "$" + n);

function useTip() {
  const [tip, setTip] = useState<any>(null);
  const show = (e, content) => {
    const box = e.currentTarget.closest(".viz").getBoundingClientRect();
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, content });
  };
  return { tip, show, hide: () => setTip(null) };
}

function Tip({ tip }) {
  if (!tip) return null;
  const { title, rows } = tip.content;
  return (
    <div className="viz-tip" style={{ left: tip.x, top: tip.y }} role="status">
      {title && <small>{title}</small>}
      {rows.map((r, i) => (
        <div key={i} className="viz-tip-row">
          {r.color && <i style={{ background: r.color }} />}
          <b>{r.value}</b>
          <span>{r.label}</span>
        </div>
      ))}
    </div>
  );
}

const Legend = ({ items }) => (
  <ul className="viz-legend">
    {items.map((it) => <li key={it.label}><i style={{ background: it.color }} />{it.label}</li>)}
  </ul>
);

// ---------- Line + area trend ----------
export function TrendChart({ months, series, format = usd }: { months: string[]; series: any[]; format?: (n: number) => string }) {
  const [table, setTable] = useState(false);
  const { tip, show, hide } = useTip();
  const [hover, setHover] = useState<any>(null);

  const W = 720, H = 260, L = 48, R = 84, T = 14, B = 30;
  const n = months.length;
  const max = Math.max(...series.flatMap((s) => s.values));
  const step = Math.pow(10, Math.floor(Math.log10(max))) / 2;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: 5 }, (_, i) => (top / 4) * i);
  const x = (i) => L + (i * (W - L - R)) / (n - 1);
  const y = (v) => T + (1 - v / top) * (H - T - B);
  const path = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = (vals) => `${path(vals)} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  // End-of-line labels, nudged apart so they never overlap.
  const ends = series.map((s) => ({ s, y: y(s.values[n - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / (W - L - R)) * (n - 1))));
    setHover(i);
    show(e, { title: months[i], rows: series.map((s) => ({ label: s.name, value: format(s.values[i]), color: s.color })) });
  };
  const leave = () => { setHover(null); hide(); };

  return (
    <div className="viz">
      <div className="viz-bar">
        <Legend items={series.map((s) => ({ label: s.name, color: s.color }))} />
        <button type="button" className="p-link" onClick={() => setTable(!table)}>{table ? "Show chart" : "Show as table"}</button>
      </div>
      {table ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Month</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
            <tbody>{months.map((m, i) => <tr key={m}><td><b>{m}</b></td>{series.map((s) => <td key={s.name}>{format(s.values[i])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label={`${series.map((s) => s.name).join(" and ")} by month`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className={t === 0 ? "viz-axis" : "viz-grid"} />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" className="viz-tick">{short(t)}</text>
            </g>
          ))}
          {months.map((m, i) => <text key={m} x={x(i)} y={H - 8} textAnchor="middle" className="viz-tick">{m.slice(0, 3)}</text>)}

          <path d={area(series[0].values)} fill={series[0].color} opacity=".1" />
          {series.map((s) => <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}

          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="viz-cross" />}
          {hover !== null && series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="4.5" fill={s.color} stroke="var(--white)" strokeWidth="2" />)}
          {hover === null && series.map((s) => <circle key={s.name} cx={x(n - 1)} cy={y(s.values[n - 1])} r="4" fill={s.color} stroke="var(--white)" strokeWidth="2" />)}

          {ends.map(({ s, y: ey }) => <text key={s.name} x={W - R + 10} y={ey + 4} className="viz-end">{s.name}</text>)}
          <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="transparent" onPointerMove={move} onPointerLeave={leave} />
        </svg>
      )}
      <Tip tip={tip} />
    </div>
  );
}

// ---------- Ranked horizontal bars ----------
export function HBars({ data, color = "var(--v1)", unit = "", max: forcedMax, format = (v: any) => v }: { data: any[]; color?: string; unit?: string; max?: number; format?: (v: any) => any }) {
  const { tip, show, hide } = useTip();
  const max = forcedMax || Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="viz">
      <ul className="viz-hbars">
        {data.map((d) => {
          const row = (
            <>
              <span className="viz-hlabel">{d.label}</span>
              <span className="viz-htrack"><i style={{ width: `${(d.value / max) * 100}%`, background: d.color || color }} /></span>
              <b className="viz-hval">{format(d.value)}{unit}</b>
            </>
          );
          const common = { className: "viz-hrow", onPointerMove: (e) => show(e, { title: d.label, rows: [{ label: d.note || "total", value: `${format(d.value)}${unit}`, color: d.color || color }] }), onPointerLeave: hide };
          return <li key={d.label}>{d.to ? <Link to={d.to} {...common}>{row}</Link> : <div {...common}>{row}</div>}</li>;
        })}
      </ul>
      <Tip tip={tip} />
    </div>
  );
}

// ---------- Segmented bar (one whole split into parts) ----------
export function SegBar({ parts, format = (v: any) => v, tall = false }: { parts: { label: string; value: number; color: string; ink?: string }[]; format?: (v: any) => any; tall?: boolean }) {
  const { tip, show, hide } = useTip();
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const live = parts.filter((p) => p.value > 0);
  return (
    <div className="viz">
      <div className={`viz-seg ${tall ? "tall" : ""}`} role="img" aria-label={parts.map((p) => `${p.label} ${format(p.value)}`).join(", ")}>
        {live.map((p) => {
          const share = Math.round((p.value / total) * 100);
          return (
            <span key={p.label} style={{ flex: p.value, background: p.color, color: p.ink || "#0b0b0b" }}
              onPointerMove={(e) => show(e, { title: p.label, rows: [{ label: `${share}% of total`, value: format(p.value), color: p.color }] })} onPointerLeave={hide}>
              {tall && share >= 12 ? `${share}%` : ""}
            </span>
          );
        })}
      </div>
      <ul className="viz-keys">
        {parts.map((p) => (
          <li key={p.label}><i style={{ background: p.color }} /><span>{p.label}</span><b>{format(p.value)}</b><em>{Math.round((p.value / total) * 100)}%</em></li>
        ))}
      </ul>
      <Tip tip={tip} />
    </div>
  );
}

// ---------- Single-number progress (one headline, no chart needed) ----------
export function Progress({ value, total, label }: { value: number; total: number; label?: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="viz-progress">
      <strong>{pct}%</strong>
      <span>{label}</span>
    </div>
  );
}
