import * as d from "./data/mock";

// One entry per admin section. `roles` decides who sees it in the sidebar.
// Sections with `columns` are rendered by the generic ListPage. Column: [key, label, kind?].
const ALL = ["Super Admin", "Sales", "Warehouse", "Accounts"];

export const sections = [
  { path: "/", label: "Dashboard", roles: ALL, custom: true },
  { path: "/customers", label: "Customers", roles: ["Super Admin", "Sales"], custom: true },
  {
    path: "/requests", label: "Requests", roles: ["Super Admin", "Sales"], addLabel: "New request", statusKey: "status", link: (r) => `/requests/${r.id}`,
    columns: [["id", "ID"], ["type", "Type"], ["customer", "Customer"], ["title", "Request"], ["budget", "Budget", "usd"], ["destination", "Destination"], ["priority", "Priority", "tag"], ["source", "Source"], ["date", "Submitted"], ["assignee", "Assigned to"], ["status", "Status", "badge"]],
    rows: d.requests,
  },
  {
    path: "/quotations", label: "Quotations", roles: ["Super Admin", "Sales"], addLabel: "New quotation", statusKey: "status", link: (r) => `/quotations/${r.id}`,
    columns: [["id", "Quote"], ["request", "Request"], ["customer", "Customer"], ["item", "Item"], ["itemCost", "Item price", "usd"], ["margin", "Margin", "usd"], ["shipping", "Shipping", "usd"], ["fee", "Service fee", "usd"], ["total", "Total (USD)", "usd"], ["totalGhs", "Total (GHS)", "ghs"], ["created", "Created"], ["expires", "Expires"], ["status", "Status", "badge"]],
    rows: d.quotations,
  },
  {
    path: "/orders", label: "Orders", roles: ["Super Admin", "Sales", "Accounts"], statusKey: "stage", link: (r) => `/orders/${r.id}`,
    columns: [["id", "Order"], ["customer", "Customer"], ["item", "Item"], ["source", "Source"], ["total", "Total (USD)", "usd"], ["quotation", "Quotation"], ["invoice", "Invoice", "invoice"], ["paidPct", "Paid", "orderpaid"], ["created", "Created"], ["assignee", "Assigned to"], ["stage", "Purchase stage", "badge"]],
    rows: d.orders,
  },
  {
    path: "/invoices", label: "Invoices & Payments", roles: ["Super Admin", "Accounts"], addLabel: "New invoice", statusKey: "status", link: (r) => `/invoices/${r.id}`,
    columns: [["id", "Invoice"], ["order", "Order"], ["customer", "Customer"], ["issued", "Issued"], ["due", "Due"], ["dueIn", "Due in", "dueIn"], ["amount", "Amount", "usd"], ["paid", "Paid", "usd"], ["balance", "Balance", "balance"], ["balanceGhs", "Balance (GHS)", "balanceGhs"], ["status", "Status", "badge"], ["pay", "", "pay"]],
    rows: d.invoices,
  },
  {
    path: "/warehouse", label: "Warehouse", roles: ["Super Admin", "Warehouse"], addLabel: "Check in item", statusKey: "status", link: (r) => `/warehouse/${r.id}`,
    columns: [["id", "Item ID"], ["customer", "Customer"], ["category", "Category"], ["item", "Item"], ["ref", "VIN / Tracking no."], ["weight", "Weight"], ["dims", "Dimensions"], ["location", "Location"], ["received", "Received"], ["days", "Days stored", "days"], ["left", "Free days left", "left"], ["fee", "Storage fee", "fee"], ["condition", "Condition"], ["photos", "Photos"], ["shipment", "Shipment"], ["status", "Status", "badge"]],
    rows: d.warehouse,
  },
  {
    path: "/shipments", label: "Shipments", roles: ["Super Admin", "Warehouse"], addLabel: "New shipment", statusKey: "stage", link: (r) => `/shipments/${r.id}`,
    columns: [["id", "Shipment"], ["mode", "Mode"], ["carrier", "Carrier"], ["route", "Route"], ["ref", "Container / AWB"], ["etd", "Departs"], ["eta", "ETA"], ["etaIn", "Arrives in", "etaIn"], ["cargo", "Cargo", "cargo"], ["stage", "Stage", "badge"]],
    rows: d.shipments,
  },
  {
    path: "/documents", label: "Documents", roles: ["Super Admin", "Warehouse", "Accounts"], addLabel: "Upload document", statusKey: "visible",
    columns: [["id", "ID"], ["name", "Document"], ["customer", "Customer"], ["order", "Order"], ["type", "Type"], ["size", "Size"], ["uploadedBy", "Uploaded by"], ["uploaded", "Uploaded"], ["visible", "Visible to customer"]],
    rows: d.documents,
  },
  {
    path: "/messages", label: "Messages", roles: ["Super Admin", "Sales"], statusKey: "status", link: (r) => `/messages/${r.id}`,
    columns: [["id", "ID"], ["customer", "Customer"], ["topic", "Topic"], ["about", "About"], ["last", "Last message"], ["channel", "Channel"], ["priority", "Priority", "badge"], ["count", "Messages", "num"], ["assignee", "Assigned to"], ["when", "When"], ["status", "Status", "badge"]],
    rows: d.messages,
  },
  {
    path: "/content", label: "Website Content", roles: ["Super Admin", "Sales"], addLabel: "New blog post", statusKey: "status",
    columns: [["id", "ID"], ["title", "Title"], ["category", "Category"], ["author", "Author"], ["date", "Date"], ["views", "Views", "num"], ["status", "Status", "badge"]],
    rows: d.posts,
  },
  { path: "/payment-verification", label: "Payment Verification", roles: ["Super Admin", "Accounts"], custom: true },
  {
    path: "/suppliers", label: "Suppliers", roles: ["Super Admin"], addLabel: "New supplier", statusKey: "status",
    note: "Supplier details, purchase costs and margins are visible to Super Admins only. They never appear on the website or in the customer dashboard.",
    columns: [["id", "ID"], ["name", "Supplier"], ["category", "Category"], ["contact", "Contact"], ["email", "Email"], ["phone", "Phone"], ["location", "Location"], ["orders", "Orders", "num"], ["spend", "Total spend", "usd"], ["status", "Status", "badge"]],
    rows: d.suppliers,
  },
  { path: "/reports", label: "Reports", roles: ["Super Admin", "Accounts"], custom: true },
  { path: "/settings", label: "Settings", roles: ["Super Admin"], custom: true },
];
