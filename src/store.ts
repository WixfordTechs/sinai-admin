// Reads a section's rows, including anything added in the panel (saved in localStorage by ListPage).
export const ROWS_KEY = "scw-admin-v8-rows"; // bumped when the demo data changes, so old saved rows are not shown
// An unpaid invoice past its due date is overdue.
export const withOverdue = (rows) => {
  const today = new Date().toISOString().slice(0, 10);
  return rows.map((r) => (r.status !== "Paid" && r.due < today ? { ...r, status: "Overdue" } : r));
};

export const loadRows = (path, fallback) => {
  let rows;
  try { rows = JSON.parse(localStorage.getItem(ROWS_KEY + path) || "null") || fallback; } catch { rows = fallback; }
  return path === "/invoices" ? withOverdue(rows) : rows;
};

export const daysSince = (date) => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 864e5));

export const saveRows = (path, rows) => localStorage.setItem(ROWS_KEY + path, JSON.stringify(rows));

// Panel settings. The storage fee is a placeholder until the client confirms the real rate.
const SETTINGS_KEY = "scw-admin-v3-settings";
const DEFAULT_SETTINGS = {
  rate: 15.5, storageFeePerDay: 2,
  company: { name: "Sinai CargoWave", email: "sinai.cargocorp@gmail.com", phoneUsa: "+1 571 697 8272", phoneGhana: "+233 54 695 0182", whatsappUsa: "15716978272", whatsappGhana: "233546950182", addressUsa: "", addressGhana: "" },
  notify: { newRequest: true, quoteApproved: true, paymentReceived: true, shipmentStage: true, storageEnding: false },
  methods: { bank: true, momo: true, card: true, cash: false },
};
export const getSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null") || {};
    return { ...DEFAULT_SETTINGS, ...saved, company: { ...DEFAULT_SETTINGS.company, ...saved.company }, notify: { ...DEFAULT_SETTINGS.notify, ...saved.notify }, methods: { ...DEFAULT_SETTINGS.methods, ...saved.methods } };
  } catch { return DEFAULT_SETTINGS; }
};
export const saveSettings = (s) => localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...getSettings(), ...s }));

// Fee = days beyond the free period x the daily rate. Shipped items stop accruing.
export const storageFee = (row) => {
  if (row.status === "Shipped") return 0;
  const over = Math.max(0, daysSince(row.received) - Number(row.free || 30));
  return over * Number(getSettings().storageFeePerDay);
};

// Supplier, purchase cost and margin are confidential: only Super Admins see them (client requirement).
export const CONFIDENTIAL = ["supplier", "supplierLink", "purchaseCost", "margin"];
export const canSeeCost = (user) => user?.role === "Super Admin";
export const hideConfidential = (row) => Object.fromEntries(Object.entries(row).filter(([k]) => !CONFIDENTIAL.includes(k)));
