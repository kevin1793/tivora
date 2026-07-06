import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./app/layout/AppLayout";
import { ThemeProvider } from "./context/ThemeContext";

// 🔐 AUTH
import { AuthProvider } from "./modules/auth/AuthProvider";
import ProtectedRoute from "./modules/auth/ProtectedRoute";
import Login from "./modules/auth/pages/Login";

// 📊 PAGES
import DashboardHome from "./modules/dashboard/pages/DashboardHome";
import SettingsPage from "./modules/settings/pages/SettingsPage";
import UsersPage from "./modules/users/pages/UsersPage";
import RolesPage from "./modules/roles/pages/RolesPage";
import InvoicesPage from "./modules/invoices/pages/InvoicesPage";
import ExpensesPage from "./modules/expenses/pages/ExpensesPage";
import InventoryPage from "./modules/inventory/pages/InventoryPage";
import OrdersPage from "./modules/orders/pages/OrdersPage";
import LogsPage from "./modules/logs/pages/LogsPage";

// 🎨 STYLES
import "./styles/theme.css";
import "./index.css";
import EmployeesPage from "./modules/employees/pages/EmployeesPage";
import VisitsPage from "./modules/visits/pages/VisitsPage";
import PatientsPage from "./modules/patients/pages/PatientsPage";
import ClaimsPage from "./modules/claims/pages/ClaimsPage";
import FinanceDashboard from "./modules/dashboard/pages/FinanceDashboard";
import IntentEnginePage from "./modules/intent-engine/pages/intentEnginePage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter basename="/tivora">
          <Routes>

            {/* 🔓 PUBLIC ROUTES */}
            <Route path="/login" element={<Login />} />

            {/* 🔐 PROTECTED APP */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardHome />} />
              <Route path="/finance-dashboard" element={<FinanceDashboard />} />
              <Route path="/intent-engine" element={<IntentEnginePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/roles" element={<RolesPage />} />
              <Route path="/invoices" element={<InvoicesPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/logs" element={<LogsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/visits"  element={<VisitsPage />} />
              <Route path="/patients" element={<PatientsPage />} />
              <Route path="/claims" element={<ClaimsPage />} />
              {/* 404 inside protected app */}
              <Route path="*" element={<h1>404 - Not Found</h1>} />
            </Route>

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);