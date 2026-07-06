import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserCog,
  Shield,
  FileText,
  DollarSign,
  Boxes,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  User,
  CalendarClock,
  ReceiptText,
  Heart,
  Command,
} from "lucide-react";

import { logout } from "../../modules/auth/auth";
import { useAuth } from "../../modules/auth/AuthProvider";

import "./sidebar.css";

export default function Sidebar({ collapsed }: { collapsed: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogout = async () => {
    await logout(user);
    navigate("/login");
  };

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* ================= LOGO ================= */}
      <div className="sidebar__logo">
        {collapsed ? "T" : "Tivora"}
      </div>

      <nav className="sidebar__nav">

        {/* ================= SYSTEM ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">SYSTEM</p>}

          <NavLink to="/" className="sidebar__link">
            <LayoutDashboard size={18} />
            {!collapsed && <span>Demo Dashboard</span>}
          </NavLink>

          <NavLink to="/finance-dashboard" className="sidebar__link">
            <LayoutDashboard size={18} />
            {!collapsed && <span>Finance Dashboard</span>}
          </NavLink>

          <NavLink to="/intent-engine" className="sidebar__link">
            <Command size={18} />
            {!collapsed && <span>Intent Engine</span>}
          </NavLink>
        </div>

        {/* ================= CORE OPERATIONS ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">CORE OPERATIONS</p>}

          {/* <NavLink to="/patients" className="sidebar__link">
            <Heart size={18} />
            {!collapsed && <span>Patients</span>}
          </NavLink> */}

          <NavLink to="/employees" className="sidebar__link">
            <User size={18} />
            {!collapsed && <span>Employees</span>}
          </NavLink>

          <NavLink to="/visits" className="sidebar__link">
            <CalendarClock size={18} />
            {!collapsed && <span>Visits</span>}
          </NavLink>

          <NavLink to="/claims" className="sidebar__link">
            <ReceiptText size={18} />
            {!collapsed && <span>Claims</span>}
          </NavLink>
        </div>

        {/* ================= FINANCE ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">FINANCE</p>}

          <NavLink to="/invoices" className="sidebar__link">
            <FileText size={18} />
            {!collapsed && <span>Invoices</span>}
          </NavLink>

          <NavLink to="/expenses" className="sidebar__link">
            <DollarSign size={18} />
            {!collapsed && <span>Expenses</span>}
          </NavLink>
        </div>

        {/* ================= INVENTORY ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">INVENTORY</p>}

          <NavLink to="/inventory" className="sidebar__link">
            <Boxes size={18} />
            {!collapsed && <span>Inventory</span>}
          </NavLink>

          <NavLink to="/orders" className="sidebar__link">
            <ClipboardList size={18} />
            {!collapsed && <span>Purchase Orders</span>}
          </NavLink>
        </div>

        {/* ================= SYSTEM MANAGEMENT ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">SYSTEM MANAGEMENT</p>}

          <NavLink to="/users" className="sidebar__link">
            <UserCog size={18} />
            {!collapsed && <span>Users</span>}
          </NavLink>

          <NavLink to="/roles" className="sidebar__link">
            <Shield size={18} />
            {!collapsed && <span>Roles</span>}
          </NavLink>

          <NavLink to="/logs" className="sidebar__link">
            <BarChart3 size={18} />
            {!collapsed && <span>Logs</span>}
          </NavLink>
        </div>

        {/* ================= SETTINGS ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">SETTINGS</p>}

          <NavLink to="/settings" className="sidebar__link">
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </div>

        {/* ================= ACCOUNT ================= */}
        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">ACCOUNT</p>}

          <button
            onClick={handleLogout}
            className="sidebar__link sidebar__logout"
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>

      </nav>
    </aside>
  );
}