import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Shield,
  FileText,
  DollarSign,
  Boxes,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut
} from "lucide-react";

import { logout } from "../../modules/auth/auth"; // adjust path if needed
import { useNavigate } from "react-router-dom";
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
      <div className="sidebar__logo">
        {collapsed ? "T" : "Tivora"}
      </div>

      <nav className="sidebar__nav">

        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">MAIN</p>}

          <NavLink to="/" className="sidebar__link">
            <LayoutDashboard size={18} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>
        </div>

        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">MANAGEMENT</p>}

          <NavLink to="/users" className="sidebar__link">
            <Users size={18} />
            {!collapsed && <span>Users</span>}
          </NavLink>

          <NavLink to="/roles" className="sidebar__link">
            <Shield size={18} />
            {!collapsed && <span>Roles</span>}
          </NavLink>

          <NavLink to="/invoices" className="sidebar__link">
            <FileText size={18} />
            {!collapsed && <span>Invoices</span>}
          </NavLink>

          <NavLink to="/expenses" className="sidebar__link">
            <DollarSign size={18} />
            {!collapsed && <span>Expenses</span>}
          </NavLink>

          <NavLink to="/inventory" className="sidebar__link">
            <Boxes size={18} />
            {!collapsed && <span>Inventory</span>}
          </NavLink>

          <NavLink to="/orders" className="sidebar__link">
            <ClipboardList size={18} />
            {!collapsed && <span>Purchase Orders</span>}
          </NavLink>

          <NavLink to="/logs" className="sidebar__link">
            <BarChart3 size={18} />
            {!collapsed && <span>Logs</span>}
          </NavLink>
        </div>

        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">SETTINGS</p>}

          <NavLink to="/settings" className="sidebar__link">
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </div>

        <div className="sidebar__section">
          {!collapsed && <p className="sidebar__label">ACCOUNT</p>}

          <button
            onClick={async () => {
              await handleLogout();
              navigate("/login");
            }}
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