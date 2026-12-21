import { getSettings } from "../store";

const usd = (n) => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

// A paper-style document (quotation, invoice, receipt) exactly as the customer would receive it. Printable.
// lines: [[description, usd]]   totals: [[label, usd, strong?]]   meta: [[label, value]]
export default function DocSheet({ kind, number, badge, meta = [], billTo, lines = [], totals = [], notes }: any) {
  const s = getSettings();
  const c = s.company;
  const ghs = (n) => "GH₵" + Math.round(Number(n) * s.rate).toLocaleString("en-US");
  return (
    <article className="doc-sheet">
      <header className="doc-head">
        <div>
          <b className="doc-brand">{c.name}</b>
          <small>{c.email}<br />USA {c.phoneUsa} · Ghana {c.phoneGhana}</small>
        </div>
        <div className="doc-title"><h2>{kind}</h2><span>{number}</span>{badge}</div>
      </header>

      <div className="doc-meta">
        <div>
          <small>Prepared for</small>
          <b>{billTo?.name || "-"}</b>
          {billTo?.email && <span>{billTo.email}</span>}
          {billTo?.phone && <span>{billTo.phone}</span>}
          {billTo?.location && <span>{billTo.location}</span>}
        </div>
        <dl>{meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>

      <table className="doc-lines">
        <thead><tr><th>Description</th><th>Amount (USD)</th><th>Amount (GHS)</th></tr></thead>
        <tbody>{lines.map(([d, v], i) => <tr key={i}><td>{d}</td><td>{usd(v)}</td><td>{ghs(v)}</td></tr>)}</tbody>
        <tfoot>
          {totals.map(([k, v, strong]) => <tr key={k} className={strong ? "strong" : ""}><td>{k}</td><td>{usd(v)}</td><td>{ghs(v)}</td></tr>)}
        </tfoot>
      </table>

      <footer className="doc-foot">
        <small>GHS amounts use the rate of 1 USD = GH₵{s.rate}.</small>
        {notes && <p>{notes}</p>}
      </footer>
    </article>
  );
}
