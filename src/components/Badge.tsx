const tones = {
  green: ["Paid", "Approved", "Active", "Delivered", "Published", "Read", "Yes", "Good", "Tested", "Converted to Order", "Exported", "Shipped", "Resolved", "Verified"],
  orange: ["New", "Pending", "Pending activation", "Unread", "Sent", "Quotation Sent", "Dispatched", "Purchased", "Unpaid"],
  gold: ["Partial", "Draft", "Under Review"],
  red: ["High", "Overdue", "Expired", "Suspended", "Information Required", "No", "Damaged", "Rejected", "Deactivated"],
  navy: ["Normal", "In Transit", "In stock", "At warehouse", "Customs / Delivery", "Order confirmed", "Deposit paid", "U.S. transport", "Received", "Warehouse Processing", "Arrived"],
};

export default function Badge({ value }) {
  const tone = Object.keys(tones).find((t) => tones[t].includes(value)) || "grey";
  return <span className={`badge ${tone}`}>{value}</span>;
}
