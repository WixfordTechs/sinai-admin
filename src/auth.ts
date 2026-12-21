// Demo-only auth (frontend). Replace with real API login + JWT/session when the backend is ready.
const KEY = "scw-admin-session";

const STAFF = [
  { email: "admin@gmail.com", password: "1qazxsw2", name: "Super Admin", role: "Super Admin" },
  { email: "sales@sinaicargowave.com", password: "sales1234", name: "Ama Sales", role: "Sales" },
  { email: "warehouse@sinaicargowave.com", password: "wh1234", name: "Kofi Warehouse", role: "Warehouse" },
  { email: "accounts@sinaicargowave.com", password: "acc1234", name: "Efua Accounts", role: "Accounts" },
];

export function signIn(email, password) {
  const u = STAFF.find((s) => s.email === email.trim().toLowerCase() && s.password === password);
  if (!u) return null;
  const { password: _p, ...safe } = u;
  sessionStorage.setItem(KEY, JSON.stringify(safe));
  return safe;
}

export const getUser = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { return null; }
};
export const signOut = () => sessionStorage.removeItem(KEY);
