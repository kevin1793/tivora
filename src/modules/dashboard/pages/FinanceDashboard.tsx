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

/* ================= PAGE ================= */

export default function FinanceDashboard() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [range, setRange] = useState<"this" | "last">("this");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await getClaims();
    setClaims(data);
  }

  /* ================= DATE HELPERS ================= */

  function getMonthBounds(type: "this" | "last") {
    const now = new Date();

    if (type === "last") {
      return {
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        end: new Date(now.getFullYear(), now.getMonth(), 0),
      };
    }

    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
    };
  }

  function inRange(dateStr: string, start: Date, end: Date) {
    const d = new Date(dateStr);
    return d >= start && d <= end;
  }

  /* ================= REVENUE RULE ================= */

  function getRevenue(c: Claim) {
    if (c.state === "paid") return c.amount;
    if (c.state === "partially_paid") return c.paidAmount ?? 0;
    return 0;
  }

  /* ================= FILTERED CLAIMS ================= */

  const filteredClaims = useMemo(() => {
    const { start, end } = getMonthBounds(range);
    return claims.filter((c) => inRange(c.date, start, end));
  }, [claims, range]);

  /* ================= METRICS ================= */

  const totalRevenue = useMemo(() => {
    return filteredClaims.reduce((sum, c) => sum + getRevenue(c), 0);
  }, [filteredClaims]);

  const totalClaims = filteredClaims.length;

  const unpaid = useMemo(() => {
    return filteredClaims.filter((c) => c.state !== "paid").length;
  }, [filteredClaims]);

  /* ================= REVENUE TREND ================= */

  const revenueByDay = useMemo(() => {
    const { end } = getMonthBounds(range);
    const daysInMonth = end.getDate();

    const daily: Record<number, number> = {};

    filteredClaims.forEach((c) => {
      const day = new Date(c.date).getDate();
      daily[day] = (daily[day] || 0) + getRevenue(c);
    });

    let running = 0;

    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      running += daily[day] || 0;

      return {
        name: `Day ${day}`,
        value: running,
      };
    });
  }, [filteredClaims, range]);

  /* ================= PIE DATA ================= */

  const invoiceData = [
    {
      name: "Paid",
      value: filteredClaims.filter((c) => c.state === "paid").length,
    },
    {
      name: "Partial",
      value: filteredClaims.filter((c) => c.state === "partially_paid").length,
    },
    {
      name: "Pending",
      value: filteredClaims.filter((c) => c.state === "approved").length,
    },
  ];

  const COLORS = ["#22c55e", "#f59e0b", "#3b82f6"];

  /* ================= UI ================= */

  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700 }}>Finance Dashboard</h1>
        <p style={{ opacity: 0.6 }}>Claims revenue analytics</p>
      </div>

      {/* FILTER PILLS */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <button
          className="btn"
          onClick={() => setRange("this")}
          style={{
            background: range === "this" ? "var(--primary)" : "var(--card)",
            color: range === "this" ? "white" : "inherit",
          }}
        >
          This Month
        </button>

        <button
          className="btn"
          onClick={() => setRange("last")}
          style={{
            background: range === "last" ? "var(--primary)" : "var(--card)",
            color: range === "last" ? "white" : "inherit",
          }}
        >
          Last Month
        </button>
      </div>

      {/* KPI STRIP */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <KPI title="Revenue (MTD)" value={`$${totalRevenue.toFixed(2)}`} />
        <KPI title="Claims" value={`${totalClaims}`} />
        <KPI title="Unpaid" value={`${unpaid}`} />
      </div>

      {/* GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
        <Panel title="Revenue Trend">
          <RevenueChart data={revenueByDay} />
        </Panel>

        <Panel title="Claim Breakdown">
          <div style={{ width: "100%", height: 260 }}>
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
        </Panel>
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function KPI({ title, value }: any) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "16px",
        padding: "14px",
      }}
    >
      <p style={{ fontSize: "12px", opacity: 0.6 }}>{title}</p>
      <h2 style={{ margin: "6px 0" }}>{value}</h2>
    </div>
  );
}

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

function RevenueChart({ data }: any) {
  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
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