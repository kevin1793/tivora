import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./app/layout/AppLayout";
import { ThemeProvider } from "./context/ThemeContext";

import DashboardHome from "./modules/dashboard/pages/DashboardHome";
import SettingsPage from "./modules/settings/pages/SettingsPage";

import "./styles/theme.css";
import "./index.css";
import UsersPage from "./modules/users/pages/UsersPage";
import RolesPage from "./modules/roles/pages/RolesPage";
import InvoicesPage from "./modules/invoices/pages/InvoicesPage";
import ExpensesPage from "./modules/expenses/pages/ExpensesPage";
import InventoryPage from "./modules/inventory/pages/InventoryPage";
import OrdersPage from "./modules/orders/pages/OrdersPage";
import LogsPage from "./modules/logs/pages/LogsPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <BrowserRouter>
      <Routes>
        
        {/* Layout wrapper */}
        <Route element={<AppLayout />}>
          
          {/* Pages inside layout */}
          <Route path="/" element={<DashboardHome />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/roles" element={<RolesPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/logs" element={<LogsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          {/* <Route path="/reports" element={<ReportsPage />} /> */}

          <Route path="*" element={<h1>404 - Not Found</h1>} />
        </Route>

      </Routes>
    </BrowserRouter>
  </ThemeProvider>
);