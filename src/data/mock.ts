// Sample data for the demo. Each list will come from the backend API later.
export const RATE = 15.5; // GHS per USD, editable in Settings

export const requestFlow = ["New", "Under Review", "Information Required", "Quotation Sent", "Approved", "Converted to Order"];
export const purchaseStages = ["Order confirmed", "Deposit paid", "Purchased", "U.S. transport", "At warehouse", "Exported"];
export const shipmentStages = ["Received", "Warehouse Processing", "Dispatched", "In Transit", "Arrived", "Customs / Delivery", "Delivered"];


export const customers = [
  { id: "C-001", name: "Kwame Mensah", email: "customer@gmail.com", phone: "+233 24 000 0000", city: "Accra", country: "Ghana", joined: "2026-06-12", orders: 3, status: "Active", verified: true },
  { id: "C-002", name: "Esi Appiah", email: "esi@example.com", phone: "+233 26 555 0101", city: "Takoradi", country: "Ghana", joined: "2026-08-03", orders: 1, status: "Active" },
  { id: "C-003", name: "Nana Owusu", email: "nana@example.com", phone: "+233 54 777 8899", city: "Tema", country: "Ghana", joined: "2026-03-21", orders: 5, status: "Active", verified: true },
  { id: "C-004", name: "Kojo Danso", email: "kojo@example.com", phone: "+233 24 222 3333", city: "Kumasi", country: "Ghana", joined: "2026-10-09", orders: 0, status: "Suspended" },
  { id: "C-005", name: "Yaw Boateng", email: "yaw@example.com", phone: "+233 20 444 5566", city: "Accra", country: "Ghana", joined: "2026-12-20", orders: 0, status: "Pending activation" },
];

export const requests = [
  { id: "REQ-1042", type: "Vehicle", customer: "Kwame Mensah", title: "2019 Toyota Camry SE", budget: 14000, destination: "Tema port", priority: "High", source: "Portal", date: "2026-12-20", assignee: "Ama Sales", status: "New" },
  { id: "REQ-1041", type: "Parts", customer: "Esi Appiah", title: "Honda CR-V engine (used)", budget: 0, destination: "Tema port", priority: "Normal", source: "Website", date: "2026-12-19", assignee: "Ama Sales", status: "Under Review" },
  { id: "REQ-1040", type: "Product", customer: "Nana Owusu", title: "Water filtration system (2 units)", budget: 2500, destination: "Tema port", priority: "Normal", source: "Website", date: "2026-12-18", assignee: "Ama Sales", status: "Under Review" },
  { id: "REQ-1039", type: "Shipping", customer: "Nana Owusu", title: "40ft container, Houston to Tema", budget: 5000, destination: "Tema port", priority: "High", source: "WhatsApp", date: "2026-12-17", assignee: "Ama Sales", status: "Quotation Sent" },
  { id: "REQ-1036", type: "Vehicle", customer: "Nana Owusu", title: "2018 Ford Explorer XLT", budget: 16500, destination: "Tema port", priority: "Normal", source: "Portal", date: "2026-12-15", assignee: "Ama Sales", status: "Information Required" },
  { id: "REQ-1038", type: "Shipping", customer: "Kwame Mensah", title: "2 barrels + 3 boxes, Woodbridge to Kumasi", budget: 0, destination: "Tema port", priority: "Normal", source: "Portal", date: "2026-12-16", assignee: "Ama Sales", status: "Information Required" },
  { id: "REQ-1030", type: "Parts", customer: "Kwame Mensah", title: "Front bumper, Hyundai Elantra", budget: 0, destination: "Kotoka airport", priority: "Low", source: "Website", date: "2026-12-12", assignee: "Ama Sales", status: "Approved" },
  { id: "REQ-1021", type: "Vehicle", customer: "Esi Appiah", title: "2016 Lexus RX 350", budget: 9500, destination: "Takoradi port", priority: "Normal", source: "Website", date: "2026-11-30", assignee: "Ama Sales", status: "Quotation Sent" },
];

export const quotations = [
  { id: "Q-2201", request: "REQ-1039", customer: "Nana Owusu", item: "40ft container, Houston to Tema", itemCost: 3900, shipping: 650, fee: 300, total: 4850, created: "2026-12-17", expires: "2026-12-28", status: "Sent" },
  { id: "Q-2199", request: "REQ-1041", customer: "Esi Appiah", item: "Honda CR-V engine (used, tested)", supplier: "Midwest Engine Recyclers (demo)", supplierLink: "https://example.com/listing/cr-v-engine", purchaseCost: 750, margin: 150, itemCost: 900, shipping: 300, fee: 50, total: 1250, created: "2026-12-19", expires: "2026-12-26", status: "Sent" },
  { id: "Q-2198", request: "REQ-1030", customer: "Kwame Mensah", item: "Hyundai Elantra front bumper", supplier: "Eastern Auto Supply (demo)", supplierLink: "https://example.com/part/elantra-bumper", purchaseCost: 300, margin: 80, itemCost: 380, shipping: 190, fee: 50, total: 620, created: "2026-12-13", expires: "2026-12-25", status: "Approved" },
  { id: "Q-2190", request: "REQ-1021", customer: "Esi Appiah", item: "2016 Lexus RX 350", itemCost: 7600, shipping: 1200, fee: 400, total: 9200, created: "2026-11-30", expires: "2026-12-10", status: "Expired" },
];

export const orders = [
  { id: "ORD-501", customer: "Kwame Mensah", item: "Hyundai Elantra bumper", source: "Sinai CargoWave sourcing", supplier: "Eastern Auto Supply (demo)", supplierLink: "https://example.com/part/elantra-bumper", purchaseCost: 300, margin: 80, total: 620, quotation: "Q-2198", invoice: "INV-3101", stage: "Purchased", created: "2026-12-14", assignee: "Ama Sales", status: "Active" },
  { id: "ORD-498", customer: "Nana Owusu", item: "2017 Toyota RAV4", source: "Auction (Copart)", total: 11400, quotation: "", invoice: "INV-3098", stage: "At warehouse", created: "2026-12-02", assignee: "Ama Sales", status: "Active" },
  { id: "ORD-490", customer: "Esi Appiah", item: "Honda Accord transmission", source: "Sinai CargoWave sourcing", supplier: "Southern Transmission Parts (demo)", supplierLink: "", purchaseCost: 1300, margin: 250, total: 1850, quotation: "", invoice: "INV-3090", stage: "Exported", created: "2026-11-25", assignee: "Ama Sales", status: "Active" },
];

export const invoices = [
  { id: "INV-3101", order: "ORD-501", customer: "Kwame Mensah", issued: "2026-12-14", amount: 620, paid: 300, due: "2026-12-30", status: "Partial" },
  { id: "INV-3098", order: "ORD-498", customer: "Nana Owusu", issued: "2026-12-02", amount: 11400, paid: 11400, due: "2026-12-14", status: "Paid" },
  { id: "INV-3090", order: "ORD-490", customer: "Esi Appiah", issued: "2026-11-26", amount: 1850, paid: 0, due: "2026-12-12", status: "Overdue" },
];

export const warehouse = [
  { id: "W-771", customer: "Nana Owusu", category: "Vehicle", item: "2017 Toyota RAV4", ref: "VIN 2T3WFREV7HW301122", weight: "1,540 kg", dims: "4.6 x 1.8 x 1.7 m", location: "Yard B-04", received: "2026-12-16", free: 30, condition: "Good", photos: 12, shipment: "", status: "In stock" },
  { id: "W-770", customer: "Esi Appiah", category: "Part", item: "Honda Accord transmission", ref: "TRK 1Z999AA10123456784", weight: "78 kg", dims: "0.8 x 0.6 x 0.5 m", location: "Rack A-12", received: "2026-12-11", free: 30, condition: "Tested", photos: 5, shipment: "SHP-880", status: "Shipped" },
  { id: "W-769", customer: "Kwame Mensah", category: "Part", item: "Hyundai Elantra bumper", ref: "TRK 9400111899223344556", weight: "12 kg", dims: "1.6 x 0.5 x 0.4 m", location: "Rack C-03", received: "2026-12-18", free: 30, condition: "New", photos: 4, shipment: "", status: "In stock" },
  { id: "W-768", customer: "Nana Owusu", category: "Boxes", item: "4 boxes, household goods", ref: "TRK 1Z999AA10987654321", weight: "96 kg", dims: "4 x 0.6 x 0.5 m", location: "Floor D-01", received: "2026-12-09", free: 30, condition: "Good", photos: 3, shipment: "SHP-879", status: "Shipped" },
];

export const shipments = [
  { id: "SHP-880", mode: "Ocean – Shared container", carrier: "Maersk", route: "Houston to Tema", ref: "MSKU 482930", etd: "2026-12-18", eta: "2027-01-14", stage: "In Transit" },
  { id: "SHP-879", mode: "Air", carrier: "Delta Cargo", route: "Atlanta to Accra", ref: "AWB 176-4521", etd: "2026-12-20", eta: "2026-12-24", stage: "Dispatched" },
  { id: "SHP-875", mode: "Ocean – Full container (40ft)", carrier: "MSC", route: "Baltimore to Tema", ref: "TGHU 771120", etd: "2026-11-20", eta: "2026-12-21", stage: "Customs / Delivery" },
];

export const documents = [
  { id: "DOC-91", name: "Bill of Lading, SHP-880", customer: "Esi Appiah", order: "ORD-490", type: "BoL", size: "184 KB", uploadedBy: "Kofi Warehouse", uploaded: "2026-12-17", visible: "Yes" },
  { id: "DOC-90", name: "Commercial invoice", customer: "Nana Owusu", order: "ORD-498", type: "Invoice", size: "92 KB", uploadedBy: "Efua Accounts", uploaded: "2026-12-16", visible: "Yes" },
  { id: "DOC-88", name: "Customs declaration", customer: "Esi Appiah", order: "ORD-490", type: "Customs", size: "240 KB", uploadedBy: "Kofi Warehouse", uploaded: "2026-12-12", visible: "No" },
];

export const messages = [
  { id: "M-58", customer: "Kojo Danso", about: "General", last: "Do you ship motorbikes to Kumasi?", when: "20 min ago", channel: "Website form", assignee: "Ama Sales", count: 1, status: "Unread", priority: "Normal", topic: "Question",
    thread: [{ who: "Kojo Danso", from: "customer", text: "Do you ship motorbikes to Kumasi? What would it cost?", when: "20 min ago" }] },
  { id: "M-57", customer: "Nana Owusu", about: "REQ-1036", last: "Can you share the Carfax report?", when: "2h ago", channel: "Portal", assignee: "Ama Sales", count: 4, status: "Unread", priority: "High", topic: "Request",
    thread: [{ who: "Nana Owusu", from: "customer", text: "Hello, I would like a 2019 Toyota Camry, budget $9,000.", when: "Yesterday 10:12" }, { who: "Ama Sales", from: "team", text: "Hi Nana, we found two options at Copart. I will send the quote today.", when: "Yesterday 11:40" }, { who: "Nana Owusu", from: "customer", text: "Great, thanks.", when: "Yesterday 11:52" }, { who: "Nana Owusu", from: "customer", text: "Can you share the Carfax report?", when: "2h ago" }] },
  { id: "M-56", customer: "Esi Appiah", about: "INV-3099", last: "I paid by mobile money, ref MM-88123.", when: "5h ago", channel: "WhatsApp", assignee: "Ama Sales", count: 3, status: "Unread", priority: "High", topic: "Payment",
    thread: [{ who: "Esi Appiah", from: "customer", text: "Good morning, how much is left on my invoice?", when: "Yesterday 09:30" }, { who: "Ama Sales", from: "team", text: "Good morning Esi, the balance is $320, due this Friday.", when: "Yesterday 09:48" }, { who: "Esi Appiah", from: "customer", text: "I paid by mobile money, ref MM-88123.", when: "5h ago" }] },
  { id: "M-54", customer: "Esi Appiah", about: "REQ-1041", last: "Thanks, I will pay tomorrow.", when: "Yesterday", channel: "WhatsApp", assignee: "Ama Sales", count: 5, status: "Read", priority: "Normal", topic: "Quote",
    thread: [{ who: "Esi Appiah", from: "customer", text: "Is the quote for the engine still valid?", when: "2 days ago" }, { who: "Ama Sales", from: "team", text: "Yes, valid until Friday. Total is $1,250 with shipping.", when: "2 days ago" }, { who: "Esi Appiah", from: "customer", text: "Thanks, I will pay tomorrow.", when: "Yesterday" }] },
  { id: "M-53", customer: "Kwame Mensah", about: "ORD-501", last: "Please send the bumper photos.", when: "2 days ago", channel: "Email", assignee: "Kofi Warehouse", count: 3, status: "Read", priority: "Normal", topic: "Order",
    thread: [{ who: "Kwame Mensah", from: "customer", text: "Has the bumper arrived at the warehouse?", when: "3 days ago" }, { who: "Kofi Warehouse", from: "team", text: "Yes, checked in on Monday. All in good condition.", when: "3 days ago" }, { who: "Kwame Mensah", from: "customer", text: "Please send the bumper photos.", when: "2 days ago" }] },
  { id: "M-50", customer: "Kwame Mensah", about: "SHP-880", last: "Thank you, received everything.", when: "6 days ago", channel: "Portal", assignee: "Ama Sales", count: 2, status: "Resolved", priority: "Normal", topic: "Shipping",
    thread: [{ who: "Ama Sales", from: "team", text: "Your shipment SHP-880 has cleared customs at Tema.", when: "6 days ago" }, { who: "Kwame Mensah", from: "customer", text: "Thank you, received everything.", when: "6 days ago" }] },
];

export const posts = [
  { id: "P-12", title: "RoRo vs Container Shipping", category: "Shipping guide", author: "Admin", date: "2026-11-30", views: 1240, status: "Published" },
  { id: "P-11", title: "Clearing cargo at Tema: documents", category: "Customs", author: "Admin", date: "2026-11-12", views: 860, status: "Published" },
  { id: "P-13", title: "Winter auction tips (draft)", category: "Vehicles", author: "Ama Sales", date: "2026-12-18", views: 0, status: "Draft" },
];

// Suppliers Sinai buys from. Confidential: Super Admin only, never shown to customers.
export const suppliers = [
  { id: "SUP-01", name: "Eastern Auto Supply (demo)", category: "Auto parts", contact: "Mike Turner", email: "orders@eastern-demo.com", phone: "+1 410 555 0141", location: "Baltimore, MD", orders: 2, spend: 640, status: "Active" },
  { id: "SUP-02", name: "Midwest Engine Recyclers (demo)", category: "Used engines", contact: "Dana Lee", email: "sales@midwest-demo.com", phone: "+1 312 555 0188", location: "Chicago, IL", orders: 1, spend: 1250, status: "Active" },
  { id: "SUP-03", name: "Southern Transmission Parts (demo)", category: "Transmissions", contact: "Carlos Ruiz", email: "parts@southern-demo.com", phone: "+1 713 555 0122", location: "Houston, TX", orders: 1, spend: 980, status: "Active" },
  { id: "SUP-04", name: "Gulf Industrial Equipment (demo)", category: "Industrial equipment", contact: "Paula Grant", email: "quotes@gulf-demo.com", phone: "+1 504 555 0170", location: "New Orleans, LA", orders: 0, spend: 0, status: "Under Review" },
];

// Bank / Zelle / mobile money receipts uploaded by customers, waiting for Accounts to verify.
export const receipts = [
  { id: "RC-104", invoice: "INV-3090", customer: "Esi Appiah", amount: 1000, method: "Mobile money", ref: "MM-88123", submitted: "2026-12-22", file: "momo-MM-88123.jpg", status: "Pending" },
  { id: "RC-103", invoice: "INV-3101", customer: "Kwame Mensah", amount: 320, method: "Zelle", ref: "ZL-55120", submitted: "2026-12-21", file: "zelle-receipt.pdf", status: "Pending" },
  { id: "RC-101", invoice: "INV-3101", customer: "Kwame Mensah", amount: 300, method: "Bank transfer", ref: "GCB-77812", submitted: "2026-12-15", file: "bank-slip.jpg", status: "Verified", by: "Efua Accounts" },
];

export const staff = [
  { id: "S-1", name: "Super Admin", email: "admin@gmail.com", role: "Super Admin", lastLogin: "Today, 09:12", status: "Active" },
  { id: "S-2", name: "Ama Sales", email: "sales@sinaicargowave.com", role: "Sales", lastLogin: "Today, 08:40", status: "Active" },
  { id: "S-3", name: "Kofi Warehouse", email: "warehouse@sinaicargowave.com", role: "Warehouse", lastLogin: "Yesterday, 17:05", status: "Active" },
  { id: "S-4", name: "Efua Accounts", email: "accounts@sinaicargowave.com", role: "Accounts", lastLogin: "Yesterday, 15:30", status: "Active" },
];

export const activity = [
  { who: "Ama Sales", what: "sent quotation Q-2201 to Nana Owusu", when: "10 min ago" },
  { who: "Kofi Warehouse", what: "checked in W-769 (Hyundai Elantra bumper)", when: "1 h ago" },
  { who: "Efua Accounts", what: "confirmed payment of $300 for INV-3101", when: "3 h ago" },
  { who: "System", what: "new customer signed up: Yaw Boateng (waiting for email activation)", when: "Yesterday" },
];

// Extra details per request, as the customer sent them from the website or portal.
// files = photos / documents the customer attached (stored by the backend later).
export const requestDetail = {
  "REQ-1042": {
    fields: [["Vehicle spec", "2019 Toyota Camry SE, low mileage, clean title"], ["Buy from", "U.S. dealership (recommended)"], ["Listing link", "cars.com/vehicledetail/…"], ["Notes", "Prefers low mileage, clean title"]],
    files: ["Listing screenshot.png"],
    history: [{ status: "New", when: "2026-12-20 09:12", by: "Customer" }],
    messages: [{ from: "customer", who: "Kwame Mensah", text: "Hello, I would like this car. Budget is $14,000.", when: "09:12" }],
  },
  "REQ-1041": {
    fields: [["Vehicle VIN", "2HKRW2H8•••••••••"], ["Part description", "Used engine, 2.4L, for Honda CR-V"], ["Preferred condition", "Used – tested"], ["Quantity", "1"]],
    files: ["engine-bay.jpg", "vin-plate.jpg"],
    history: [{ status: "New", when: "2026-12-19 08:30", by: "Customer" }, { status: "Under Review", when: "2026-12-19 10:05", by: "Ama Sales" }],
    messages: [],
  },
  "REQ-1040": {
    fields: [["Product", "Whole-house water filtration system"], ["Category", "Filtration systems"], ["Brand / model", "10 GPM, 3-stage"], ["Quantity", "2"]],
    files: ["Spec sheet.pdf"],
    history: [{ status: "New", when: "2026-12-18 16:20", by: "Customer" }, { status: "Under Review", when: "2026-12-19 09:00", by: "Ama Sales" }],
    messages: [],
  },
  "REQ-1039": {
    fields: [["What are you shipping?", "Full container (40ft)"], ["Shipping method", "Ocean – Full container (20ft / 40ft)"], ["Pickup", "Houston, TX"]],
    files: ["Packing list.xlsx"],
    history: [], messages: [],
  },
  "REQ-1038": {
    fields: [["What are you shipping?", "Barrels + boxes"], ["Packages", "2 barrels, 3 boxes"], ["Shipping method", "Ocean – Shared container"], ["Pickup", "Woodbridge, VA"]],
    files: [], history: [], messages: [],
  },
  "REQ-1036": {
    fields: [["Buy from", "Auction – Copart / IAA"], ["Listing link", "copart.com/lot/…"]],
    files: [], history: [], messages: [],
  },
  "REQ-1030": {
    fields: [["Vehicle VIN", "5NPD84LF•••••••••"], ["Part description", "Front bumper cover, Hyundai Elantra"], ["Preferred condition", "New"], ["Quantity", "1"]],
    files: ["damaged-bumper.jpg"],
    history: [], messages: [],
  },
  "REQ-1021": {
    fields: [["Buy from", "U.S. dealership (recommended)"], ["Listing link", "autotrader.com/cars-for-sale/…"]],
    files: [], history: [], messages: [],
  },
};

// Sample monthly history for the revenue chart. The backend will replace this with real monthly totals.
export const monthly = {
  months: ["July", "August", "September", "October", "November", "December"],
  invoiced: [9200, 11800, 10400, 13100, 15600, 13870],
  collected: [7800, 10200, 9900, 11300, 12400, 11700],
};

// What each role can open (Super Admin, Sales, Warehouse, Accounts). Shown in Settings; the sidebar enforces it.
export const roleAccess = [
  ["Dashboard", true, true, true, true],
  ["Customers", true, true, false, false],
  ["Requests", true, true, false, false],
  ["Quotations", true, true, false, false],
  ["Orders", true, true, false, true],
  ["Invoices & Payments", true, false, false, true],
  ["Warehouse", true, false, true, false],
  ["Shipments", true, false, true, false],
  ["Documents", true, false, true, true],
  ["Messages", true, true, false, false],
  ["Website Content", true, true, false, false],
  ["Reports", true, false, false, true],
  ["Payment Verification", true, false, false, true],
  ["Suppliers", true, false, false, false],
  ["Settings", true, false, false, false],
];
