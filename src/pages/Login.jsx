import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signIn } from "../auth.js";
import { shipmentStages } from "../data/mock.js";
import Brand from "../components/Brand.jsx";
import { SITE_URL } from "../components/Layout.jsx";

export default function Login() {
  const nav = useNavigate();
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.currentTarget));
    if (signIn(email, password)) nav("/");
    else setError("We couldn't sign you in. Check your email and password.");
  };

  return (
    <main className="auth">
      <section className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow light">Staff access</span>
          <h1 className="h2">Run every request, order and shipment from one place</h1>
          <p className="body">Review requests, send quotations, confirm payments and move shipments from the U.S. warehouse to the customer's door in Ghana.</p>
          <ol className="auth-stages">
            {shipmentStages.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}
          </ol>
        </div>
        <a href={SITE_URL} className="auth-back">← Back to website</a>
      </section>

      <section className="auth-main">
        <form className="auth-card" onSubmit={submit}>
          <h2 className="h4">Admin sign in</h2>
          <p className="body">Only Sinai CargoWave staff can sign in here. Customers use the customer portal.</p>
          <label className="field">Email<input name="email" required type="email" placeholder="you@sinaicargowave.com" onChange={() => setError("")} /></label>
          <label className="field">Password<input name="password" required type="password" placeholder="••••••••" onChange={() => setError("")} /></label>
          {error && <p className="auth-error small" role="alert">{error}</p>}
          <button type="submit" className="submit">Sign in</button>
          <p className="auth-demo small"><b>Demo:</b> admin@sinaicargowave.com / admin1234</p>
        </form>
      </section>
    </main>
  );
}
