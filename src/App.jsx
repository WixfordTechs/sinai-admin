import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getUser } from "./auth.js";
import { sections } from "./sections.js";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Customers from "./pages/Customers.jsx";
import ListPage from "./pages/ListPage.jsx";
import RequestDetail from "./pages/RequestDetail.jsx";
import WarehouseDetail from "./pages/WarehouseDetail.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import ShipmentDetail from "./pages/ShipmentDetail.jsx";
import InvoiceDetail from "./pages/InvoiceDetail.jsx";
import CustomerDetail from "./pages/CustomerDetail.jsx";
import QuotationDetail from "./pages/QuotationDetail.jsx";
import PaymentDetail from "./pages/PaymentDetail.jsx";
import MessageDetail from "./pages/MessageDetail.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";

const custom = { "/": Dashboard, "/customers": Customers, "/reports": Reports, "/settings": Settings };

const details = { "/requests": RequestDetail, "/warehouse": WarehouseDetail, "/orders": OrderDetail, "/shipments": ShipmentDetail, "/invoices": InvoiceDetail, "/customers": CustomerDetail, "/quotations": QuotationDetail, "/payments": PaymentDetail, "/messages": MessageDetail };
// Payments have no section of their own: whoever can open Invoices can open a receipt.
const gate = (p) => (p === "/payments" ? "/invoices" : p);

export default function App() {
  useLocation(); // re-check the session on every navigation (login / sign out)
  const user = getUser();
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const allowed = sections.filter((s) => s.roles.includes(user.role));
  return (
    <Routes>
      <Route element={<Layout user={user} />}>
        {allowed.map((s) => {
          const Page = custom[s.path];
          return <Route key={s.path} path={s.path} element={Page ? <Page user={user} /> : <ListPage key={s.path} section={s} user={user} />} />;
        })}
        {Object.entries(details).filter(([p]) => allowed.some((s) => s.path === gate(p))).map(([p, Page]) => <Route key={p} path={`${p}/:id`} element={<Page user={user} />} />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="/login" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
