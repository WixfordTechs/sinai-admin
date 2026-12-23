import { requestFlow, purchaseStages, shipmentStages } from "./data/mock";

// Add-form fields and status choices per section.
// field: [key, label, type, options?]   type: text | number | date | select
// Shipping options offered on the website (barrels, boxes, cargo, vehicles, full containers).
export const SHIP_MODES = ["Ocean – Shared container", "Ocean – Full container (20ft)", "Ocean – Full container (40ft)", "Ocean – RoRo", "Air"];
const today = () => new Date().toISOString().slice(0, 10);
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

export const forms = {
  "/requests": {
    prefix: "REQ-", start: 1043, statusOptions: requestFlow,
    fields: [
      ["type", "Type", "select", ["Vehicle", "Parts", "Product", "Shipping"]], ["customer", "Customer", "text"], ["title", "Request (what does the customer need?)", "text"],
      ["budget", "Customer budget (USD)", "number"], ["destination", "Destination", "select", ["Tema port", "Takoradi port", "Kotoka airport", "Other"]],
      ["priority", "Priority", "select", ["High", "Normal", "Low"]], ["source", "How did it arrive?", "select", ["Website", "Portal", "WhatsApp", "Phone", "Email"]], ["assignee", "Assigned to", "text"],
    ],
    defaults: () => ({ date: today(), status: "New", assignee: "Ama Sales" }),
  },
  "/quotations": {
    prefix: "Q-", start: 2202, statusOptions: ["Draft", "Sent", "Approved", "Expired"],
    fields: [
      ["request", "Request ID", "text"], ["customer", "Customer", "text"], ["item", "Item or service", "text"],
      ["supplier", "Supplier (admin only, parts)", "text"], ["purchaseCost", "Purchase cost (USD, admin only)", "number"], ["margin", "Margin (USD, admin only)", "number"],
      ["itemCost", "Item price to customer (USD) – leave empty to use cost + margin", "number"], ["shipping", "Shipping cost (USD)", "number"], ["fee", "Service fee (USD)", "number"], ["expires", "Valid until", "date"],
    ],
    defaults: () => ({ status: "Draft", created: today(), expires: inDays(7) }),
  },
  "/orders": { statusOptions: purchaseStages },
  "/invoices": {
    prefix: "INV-", start: 3102,
    fields: [["order", "Order", "text"], ["customer", "Customer", "text"], ["amount", "Amount (USD)", "number"], ["due", "Due date", "date"]],
    defaults: () => ({ paid: 0, status: "Unpaid", issued: today() }),
  },
  "/warehouse": {
    prefix: "W-", start: 772, statusOptions: ["In stock", "Shipped"],
    fields: [["category", "Category", "select", ["Vehicle", "Part", "Product", "Barrels", "Boxes", "Cargo"]], ["customer", "Customer", "text"], ["item", "Item", "text"], ["ref", "VIN / Tracking no.", "text"], ["weight", "Weight (e.g. 78 kg)", "text"], ["dims", "Dimensions (L x W x H)", "text"], ["location", "Storage location (e.g. Rack A-12)", "text"], ["condition", "Condition", "select", ["New", "Good", "Tested", "Damaged"]], ["photos", "Number of photos", "number"], ["free", "Free storage days", "number"]],
    defaults: () => ({ received: today(), shipment: "", status: "In stock" }),
  },
  "/shipments": {
    prefix: "SHP-", start: 881, statusOptions: shipmentStages,
    fields: [["mode", "Mode", "select", SHIP_MODES], ["carrier", "Carrier / airline", "text"], ["route", "Route (e.g. Houston to Tema)", "text"], ["ref", "Container / AWB", "text"], ["etd", "Departure date", "date"], ["eta", "Expected arrival", "date"]],
    defaults: () => ({ stage: "Received" }),
  },
  "/documents": {
    prefix: "DOC-", start: 92, statusOptions: ["Yes", "No"],
    fields: [["name", "Document name", "text"], ["customer", "Customer", "text"], ["order", "Order", "text"], ["type", "Type", "select", ["BoL", "Invoice", "Customs", "Title", "Other"]]],
    defaults: (user) => ({ uploaded: today(), uploadedBy: user?.name || "Staff", size: "-", visible: "No" }),
  },
  "/messages": { statusOptions: ["Unread", "Read", "Resolved"] },
  "/suppliers": {
    prefix: "SUP-", start: 5, statusOptions: ["Active", "Under Review", "Suspended"],
    fields: [["name", "Supplier name", "text"], ["category", "Category", "select", ["Auto parts", "Used engines", "Transmissions", "Industrial equipment", "Filtration", "Vehicles", "Other"]], ["contact", "Contact person", "text"], ["email", "Email", "text"], ["phone", "Phone", "text"], ["location", "City, State", "text"]],
    defaults: () => ({ orders: 0, spend: 0, status: "Active" }),
  },
  "/content": {
    prefix: "P-", start: 14, statusOptions: ["Draft", "Published"],
    fields: [["title", "Title", "text"], ["category", "Category", "select", ["Shipping guide", "Customs", "Vehicles", "Auto parts", "News"]], ["author", "Author", "text"]],
    defaults: () => ({ date: today(), views: 0, status: "Draft" }),
  },
};
