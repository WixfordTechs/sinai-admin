import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getUser } from "./auth";
import { sections } from "./sections";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import ListPage from "./pages/ListPage";
import RequestDetail from "./pages/RequestDetail";
import WarehouseDetail from "./pages/WarehouseDetail";
import OrderDetail from "./pages/OrderDetail";
import ShipmentDetail from "./pages/ShipmentDetail";
import InvoiceDetail from "./pages/InvoiceDetail";
import CustomerDetail from "./pages/CustomerDetail";
import QuotationDetail from "./pages/QuotationDetail";
import PaymentDetail from "./pages/PaymentDetail";
import MessageDetail from "./pages/MessageDetail";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import PaymentVerification from "./pages/PaymentVerification";

const custom = { "/": Dashboard, "/customers": Customers, "/reports": Reports, "/settings": Settings, "/payment-verification": PaymentVerification };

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
