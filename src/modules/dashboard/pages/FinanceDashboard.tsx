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

import { useEffect, useMemo, useState } from "react";
import { getClaims, type Claim } from "../../claims/services/claimService";
import { getInvoices } from "../../invoices/services/invoiceService"; // New function
import { getVisits } from "../../visits/services/visitService";
import { getEmployees } from "../../employees/services/employeeService";
import { getExpenses } from "../../expenses/services/expenseService";

/* ================= TYPES ================= */
type Range = "this" | "last";

/* ================= PAGE ================= */
function Metric({ label, value, color }: any) {
  return (
    <div
      style={{
        padding: "12px",
        borderRadius: "12px",
        border: "1px solid var(--border)",
        background: "rgba(255,255,255,0.02)",
      }}
    >
      <div style={{ fontSize: 12, opacity: 0.6 }}>{label}</div>
      <div
        style={{
          fontSize: 18,
          fontWeight: 700,
          marginTop: 6,
          color: color || "var(--text)",
        }}
      >
        {value}
      </div>
    </div>
  );
}

// Define KPI component similarly to Metric
function KPI({ label, value, color }: any) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <div style={{ fontSize: 12, opacity: 0.6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, marginTop: 6 }}>
        {value}
      </div>
    </div>
  );
}

export default function FinanceDashboard() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]); // New state for invoices
  const [visits, setVisits] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [range, setRange] = useState<Range>("this");

  useEffect(() => {
    load();
  }, []);

  // Load data
  async function load() {
    const [c, v, e, ex, inv] = await Promise.all([ // Include invoices loading
      getClaims(),
      getVisits(),
      getEmployees(),
      getExpenses(),
      getInvoices(), // Fetch invoices
    ]);

    setClaims(c);
    setVisits(v);
    setEmployees(e);
    setExpenses(ex);
    setInvoices(inv); // Set invoices state
  }

  /* ================= DATE HELPERS ================= */
  function formatMoney(value: number) {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function inRange(dateStr: string, range: Range) {
    const d = new Date(dateStr);
    const now = new Date();

    if (range === "this") {
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }

    const last = new Date(now);
    last.setMonth(now.getMonth() - 1);

    return (
      d.getMonth() === last.getMonth() &&
      d.getFullYear() === last.getFullYear()
    );
  }

  /* ================= FILTERED DATA ================= */
  const filteredClaims = useMemo(() => {
    return claims.filter((c) => inRange(c.date, range));
  }, [claims, range]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => inRange(inv.date, range)); // Filter invoices
  }, [invoices, range]);

  const filteredVisits = useMemo(() => {
    return visits.filter((v) => inRange(v.start, range));
  }, [visits, range]);

  /* ================= REVENUE ================= */
  // Calculate Claims Revenue
  const claimRevenue = useMemo(() => {
    return filteredClaims.reduce((sum, c) => {
      if (c.state === "paid") return sum + (c.amount ?? 0);
      if (c.state === "partially_paid") return sum + (c.paidAmount ?? 0);
      return sum;
    }, 0);
  }, [filteredClaims]);

  // Calculate Invoices Revenue
  const invoiceRevenue = useMemo(() => {
    return filteredInvoices.reduce((sum, inv) => {
      if (inv.status === "paid") return sum + (inv.amount ?? 0);
      if (inv.status === "partially_paid") return sum + (inv.paidAmount ?? 0);
      return sum;
    }, 0);
  }, [filteredInvoices]);

  const revenue = claimRevenue + invoiceRevenue; // Combine both claim and invoice revenue

  /* ================= PAYROLL + EXPENSES (COSTS) ================= */
  const payroll = useMemo(() => {
    const empMap = Object.fromEntries(
      employees.map((e) => [e.id, e])
    );

    return filteredVisits.reduce((sum, v) => {
      const emp = empMap[v.employeeId];
      if (!emp) return sum;

      const hours =
        (new Date(v.end).getTime() - new Date(v.start).getTime()) / (1000 * 60 * 60);

      return sum + hours * (emp.rate ?? 0);
    }, 0);
  }, [filteredVisits, employees]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0);
  }, [expenses]);

  const totalCosts = payroll + totalExpenses; // Payroll + Expenses

  /* ================= PROFIT ================= */
  const profit = revenue - totalCosts;

  /* ================= REVENUE BY DAY ================= */
  const revenueByDay = useMemo(() => {
    const map: Record<number, number> = {};

    filteredClaims.forEach((c) => {
      const day = new Date(c.date).getDate();
      const value =
        c.state === "paid"
          ? c.amount
          : c.state === "partially_paid"
          ? c.paidAmount ?? 0
          : 0;

      map[day] = (map[day] || 0) + value;
    });

    return Array.from({ length: 31 }, (_, i) => {
      const day = i + 1;
      return {
        name: `Day ${day}`,
        value: map[day] || 0,
      };
    });
  }, [filteredClaims]);

  /* ================= DEBUG LOGS ================= */
  useEffect(() => {
    console.log("Filtered Claims:", filteredClaims);
    console.log("Filtered Invoices:", filteredInvoices);
    console.log("Completed Visits:", filteredVisits);
    console.log("Payroll Cost:", payroll);
    console.log("Total Expenses:", totalExpenses);
    console.log("Total Costs:", totalCosts);
    console.log("Revenue:", revenue);
    console.log("Profit:", profit);
  }, [filteredClaims, filteredInvoices, filteredVisits, payroll, totalExpenses, revenue, profit]);

  /* ================= UI ================= */
  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700 }}>Finance Dashboard</h1>
        <p style={{ opacity: 0.6 }}>Revenue, Costs & Profit Overview</p>
      </div>

      {/* FILTER PILLS */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          className={range === "this" ? "btn-primary" : "btn"}
          onClick={() => setRange("this")}
        >
          This Month
        </button>

        <button
          className={range === "last" ? "btn-primary" : "btn"}
          onClick={() => setRange("last")}
        >
          Last Month
        </button>
      </div>

      {/* KPI ROW */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <KPI label="Revenue" value={`$${formatMoney(revenue)}`} color="#3b82f6" />
        <KPI label="Costs" value={`$${formatMoney(totalCosts)}`} color="#ef4444" />
        <KPI
          label="Profit"
          value={`$${formatMoney(profit)}`}
          color={profit >= 0 ? "#22c55e" : "#ef4444"}
        />
      </div>

      {/* REVENUE BREAKDOWN */}
      <Panel title="Revenue Breakdown">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
          }}
        >
          <Metric label="Invoices" value={`$${formatMoney(invoiceRevenue)}`} color="#3b82f6" />
          <Metric label="Claims" value={`$${formatMoney(claimRevenue)}`} color="#3b82f6" />
        </div>
      </Panel>

      {/* COSTS BREAKDOWN */}
      <Panel title="Costs Breakdown">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
          }}
        >
          <Metric label="Payroll" value={`$${formatMoney(payroll)}`} color="#ef4444" />
          <Metric label="Expenses" value={`$${formatMoney(totalExpenses)}`} color="#ef4444" />
        </div>
      </Panel>

      {/* PROFIT & MARGIN */}
      <Panel title="Profit & Margin">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
          }}
        >
          <Metric label="Profit" value={`$${formatMoney(profit)}`} color={profit >= 0 ? "#22c55e" : "#ef4444"} />
          <Metric label="Profit Margin" value={`${((profit / revenue) * 100 || 0).toFixed(1)}%`} color={profit >= 0 ? "#22c55e" : "#ef4444"} />
        </div>
      </Panel>

      {/* REVENUE TREND */}
      <Panel title="Revenue Trend (Daily)">
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={revenueByDay}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}

/* ================= UI HELPERS ================= */
function Panel({ title, children }: any) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
      }}
    >
      <h3 style={{ marginBottom: 10 }}>{title}</h3>
      {children}
    </div>
  );
}