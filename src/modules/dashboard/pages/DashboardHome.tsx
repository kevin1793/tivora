import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useNavigate } from "react-router-dom";

export default function DashboardHome() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>
          Dashboard
        </h1>
        <p style={{ opacity: 0.6, marginTop: 6 }}>
          Business overview and system intelligence
        </p>
      </div>

      {/* KPI STRIP */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <KPI
          title="Revenue"
          value="$18,240"
          delta="+12%"
          subtitle="vs last week"
          data={[6, 10, 8, 14, 12, 18, 22]}
        />

        <KPI
          title="Users"
          value="124"
          delta="+4%"
          subtitle="active users"
          data={[3, 5, 6, 8, 9, 10, 11]}
        />

        <KPI
          title="Invoices"
          value="38"
          delta="+2%"
          subtitle="open + closed"
          data={[2, 4, 3, 6, 5, 7, 6]}
        />

        <KPI
          title="Inventory Alerts"
          value="5"
          delta="-1"
          subtitle="low stock items"
          data={[8, 7, 6, 6, 5, 5, 4]}
        />
      </div>

      {/* MAIN GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "16px",
        }}
      >
        {/* LEFT SIDE */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* REVENUE CHART */}
          <Panel title="Revenue Trend">
            <RevenueChart />
          </Panel>

          {/* MODULE SHORTCUTS */}
          <Panel title="Modules">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "10px",
              }}
            >
              <MiniCard label="Users" onClick={() => navigate("/users")} />
              <MiniCard label="Roles" onClick={() => navigate("/roles")} />
              <MiniCard label="Invoices" onClick={() => navigate("/invoices")} />
              <MiniCard label="Inventory" onClick={() => navigate("/inventory")} />
              <MiniCard label="Expenses" onClick={() => navigate("/expenses")} />
              <MiniCard label="Logs" onClick={() => navigate("/logs")} />
            </div>
          </Panel>

          {/* SYSTEM STATUS */}
          <Panel title="System Overview">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              <StatusCard label="API Health" status="healthy" />
              <StatusCard label="Database" status="healthy" />
              <StatusCard label="Auth System" status="warning" />
              <StatusCard label="Billing" status="healthy" />
            </div>
          </Panel>
        </div>

        {/* RIGHT SIDE */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* INVOICE CHART */}
          <Panel title="Invoice Status">
            <InvoicePie />
          </Panel>

          {/* QUICK ACTIONS */}
          <Panel title="Quick Actions">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <ActionButton label="Create User" />
              <ActionButton label="New Invoice" />
              <ActionButton label="Add Expense" />
              <ActionButton label="Inventory Item" />
            </div>
          </Panel>

          {/* ALERTS */}
          <Panel title="Alerts">
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Alert text="5 inventory items are low stock" type="warning" />
              <Alert text="3 invoices overdue > 7 days" type="error" />
              <Alert text="New user signup spike detected" type="info" />
            </div>
          </Panel>

          {/* ACTIVITY */}
          <Panel title="Recent Activity">
            <Activity text="John created invoice INV-1003" />
            <Activity text="Inventory updated: Low stock detected" />
            <Activity text="New user invited: sarah@example.com" />
            <Activity text="Role permissions updated (Manager)" />
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ================= KPI ================= */
function KPI({ title, value, delta, subtitle, data }: any) {
  const isPositive = String(delta).includes("+");

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "16px",
        padding: "14px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <p style={{ fontSize: "12px", opacity: 0.6 }}>{title}</p>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 600,
            color: isPositive ? "#22c55e" : "#ef4444",
          }}
        >
          {delta}
        </span>
      </div>

      <h2 style={{ margin: "6px 0" }}>{value}</h2>

      <p style={{ fontSize: "12px", opacity: 0.6 }}>{subtitle}</p>

      <div style={{ display: "flex", gap: "3px", marginTop: "10px" }}>
        {data?.map((v: number, i: number) => (
          <div
            key={i}
            style={{
              height: `${v}px`,
              width: "4px",
              borderRadius: "2px",
              background: isPositive ? "#3b82f6" : "#f97316",
              opacity: 0.8,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ================= PANEL ================= */
function Panel({ title, children }: any) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "16px",
        padding: "16px",
      }}
    >
      <h3 style={{ marginBottom: "12px" }}>{title}</h3>
      {children}
    </div>
  );
}

/* ================= MINI CARD ================= */
function MiniCard({ label, onClick }: any) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: "12px",
        borderRadius: "12px",
        border: "1px solid var(--border)",
        cursor: "pointer",
        textAlign: "center",
        fontWeight: 500,
        transition: "0.2s",
      }}
      onMouseOver={(e) =>
        (e.currentTarget.style.transform = "translateY(-2px)")
      }
    >
      {label}
    </div>
  );
}

/* ================= STATUS ================= */
function StatusCard({ label, status }: any) {
  const colors: any = {
    healthy: "#22c55e",
    warning: "#facc15",
    error: "#ef4444",
  };

  return (
    <div
      style={{
        padding: "10px",
        borderRadius: "12px",
        border: "1px solid var(--border)",
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      <span style={{ fontSize: "13px" }}>{label}</span>
      <span style={{ fontSize: "11px", color: colors[status], fontWeight: 600 }}>
        ● {status}
      </span>
    </div>
  );
}

/* ================= ACTION ================= */
function ActionButton({ label }: any) {
  return (
    <button
      style={{
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid var(--border)",
        background: "var(--card)",
        cursor: "pointer",
        fontSize: "13px",
        color: "var(--text)",
      }}
    >
      + {label}
    </button>
  );
}

/* ================= ALERT ================= */
function Alert({ text, type }: any) {
  const colors: any = {
    warning: "#facc15",
    error: "#ef4444",
    info: "#3b82f6",
  };

  return (
    <div
      style={{
        padding: "10px",
        borderRadius: "10px",
        border: "1px solid var(--border)",
        borderLeft: `4px solid ${colors[type]}`,
        fontSize: "13px",
      }}
    >
      {text}
    </div>
  );
}

/* ================= ACTIVITY ================= */
function Activity({ text }: any) {
  return (
    <div
      style={{
        fontSize: "13px",
        padding: "8px 0",
        borderBottom: "1px solid var(--border)",
        opacity: 0.85,
      }}
    >
      {text}
    </div>
  );
}

/* ================= CHARTS ================= */

const revenueData = [
  { name: "Mon", value: 1200 },
  { name: "Tue", value: 2100 },
  { name: "Wed", value: 1800 },
  { name: "Thu", value: 2400 },
  { name: "Fri", value: 3200 },
];

function RevenueChart() {
  return (
    <div style={{ width: "100%", height: 220 }}>
      <ResponsiveContainer>
        <LineChart data={revenueData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const invoiceData = [
  { name: "Paid", value: 18 },
  { name: "Pending", value: 12 },
  { name: "Overdue", value: 8 },
];

const COLORS = ["#22c55e", "#facc15", "#ef4444"];

function InvoicePie() {
  return (
    <div style={{ width: "100%", height: 220 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={invoiceData} dataKey="value" outerRadius={80}>
            {invoiceData.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}