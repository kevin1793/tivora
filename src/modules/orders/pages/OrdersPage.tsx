import { useMemo, useState } from "react";

type OrderStatus = "paid" | "pending" | "shipped" | "cancelled";

type Order = {
  id: string;
  customer: string;
  total: number;
  status: OrderStatus;
  date: string;
};

const dummyOrders: Order[] = [
  { id: "ORD-1001", customer: "Acme Corp", total: 1200, status: "paid", date: "2026-04-10" },
  { id: "ORD-1002", customer: "Globex Inc", total: 800, status: "pending", date: "2026-04-08" },
  { id: "ORD-1003", customer: "Wayne Enterprises", total: 5400, status: "shipped", date: "2026-04-05" },
  { id: "ORD-1004", customer: "Stark Industries", total: 3200, status: "cancelled", date: "2026-03-28" },
  { id: "ORD-1005", customer: "Umbrella Corp", total: 950, status: "paid", date: "2026-03-25" },
  { id: "ORD-1006", customer: "Oscorp", total: 4100, status: "pending", date: "2026-03-20" },

  { id: "ORD-1007", customer: "Initech", total: 2300, status: "shipped", date: "2026-02-15" },
  { id: "ORD-1008", customer: "Hooli", total: 1800, status: "paid", date: "2026-02-10" },
  { id: "ORD-1009", customer: "Vandelay Industries", total: 6700, status: "pending", date: "2026-01-22" },
  { id: "ORD-1010", customer: "Soylent Corp", total: 540, status: "paid", date: "2026-01-18" },
  { id: "ORD-1011", customer: "Massive Dynamic", total: 9900, status: "shipped", date: "2026-01-05" },

  { id: "ORD-1012", customer: "Tyrell Corp", total: 12000, status: "paid", date: "2025-11-12" },
  { id: "ORD-1013", customer: "Cyberdyne Systems", total: 8600, status: "cancelled", date: "2025-10-30" },
  { id: "ORD-1014", customer: "Wonka Industries", total: 4300, status: "shipped", date: "2025-09-14" },
  { id: "ORD-1015", customer: "Wayne Foundation", total: 2100, status: "paid", date: "2025-08-01" },

  { id: "ORD-1016", customer: "Stark Labs", total: 0, status: "pending", date: "2026-04-12" },
  { id: "ORD-1017", customer: "Acme Corp", total: 15000, status: "paid", date: "2025-12-25" },
];

type SortKey = "id" | "customer" | "total" | "date";

const statusOptions = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Shipped", value: "shipped" },
  { label: "Cancelled", value: "cancelled" },
] as const;

const dateOptions = [
  { label: "This Year", value: "year" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 7 Days", value: "7d" },
] as const;

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof statusOptions)[number]["value"]>("all");

  const [dateFilter, setDateFilter] =
    useState<(typeof dateOptions)[number]["value"]>("year");

  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((p) => (p === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  /* ================= FILTER LAYER ================= */
  const baseFiltered = useMemo(() => {
    const now = new Date();

    return dummyOrders.filter((o) => {
      const orderDate = new Date(o.date);

      const matchesSearch =
        o.customer.toLowerCase().includes(search.toLowerCase()) ||
        o.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : o.status === statusFilter;

      let matchesDate = true;

      if (dateFilter === "7d") {
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 7);
        matchesDate = orderDate >= cutoff;
      }

      if (dateFilter === "30d") {
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 30);
        matchesDate = orderDate >= cutoff;
      }

      if (dateFilter === "year") {
        matchesDate = orderDate.getFullYear() === now.getFullYear();
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [search, statusFilter, dateFilter]);

  /* ================= SORT LAYER ================= */
  const filtered = useMemo(() => {
    return [...baseFiltered].sort((a, b) => {
      let aVal: any = a[sortKey];
      let bVal: any = b[sortKey];

      if (sortKey === "date") {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (typeof aVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }

      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [baseFiltered, sortKey, sortDir]);

  /* ================= KPI VALUES ================= */
  const totalRevenue = useMemo(() => {
    return baseFiltered.reduce((sum, o) => sum + o.total, 0);
  }, [baseFiltered]);

  const totalOrders = baseFiltered.length;
  const paidOrders = baseFiltered.filter((o) => o.status === "paid").length;
  const pendingOrders = baseFiltered.filter((o) => o.status === "pending").length;
  const shippedOrders = baseFiltered.filter((o) => o.status === "shipped").length;

  /* ================= DYNAMIC LABEL ================= */
  const revenueLabel = useMemo(() => {
    const datePart =
      dateFilter === "year"
        ? "This Year"
        : dateFilter === "30d"
        ? "Last 30 Days"
        : "Last 7 Days";

    const statusPart =
      statusFilter === "all"
        ? ""
        : ` - ${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}`;

return (
  <span>
    <div>Total Revenue</div>
    <div style={{ fontSize: "12px", opacity: 0.7 }}>
      {datePart}
      {statusPart}
    </div>
  </span>
);
  }, [statusFilter, dateFilter]);

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "10px" }}>Orders</h1>

      {/* ================= KPI ROW ================= */}
      <div style={kpiRow}>
        <KpiCard title={revenueLabel} value={`$${totalRevenue.toLocaleString()}`} />
        <KpiCard title="Total Orders" value={totalOrders} />
        <KpiCard title="Paid Orders" value={paidOrders} />
        <KpiCard title="Pending Orders" value={pendingOrders} />
        <KpiCard title="Shipped Orders" value={shippedOrders} />
      </div>

      {/* ================= TOOLBAR ================= */}
      <div style={toolbar}>
        <input
          placeholder="Search orders..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={input}
        />

        {/* STATUS FILTER */}
        <div style={segmented}>
          {statusOptions.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              style={{
                ...segBtn,
                background:
                  statusFilter === s.value ? "var(--primary)" : "transparent",
                color: statusFilter === s.value ? "#fff" : "var(--text)",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* DATE FILTER */}
        <div style={segmented}>
          {dateOptions.map((d) => (
            <button
              key={d.value}
              onClick={() => setDateFilter(d.value)}
              style={{
                ...segBtn,
                background:
                  dateFilter === d.value ? "var(--primary)" : "transparent",
                color: dateFilter === d.value ? "#fff" : "var(--text)",
              }}
            >
              {d.label}
            </button>
          ))}
        </div>

        <button style={exportBtn}>Export</button>
      </div>

      {/* ================= TABLE ================= */}
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr style={theadRow}>
              <th style={th} onClick={() => handleSort("id")}>
                Order {sortKey === "id" ? indicator(sortDir) : "↕"}
              </th>
              <th style={th} onClick={() => handleSort("customer")}>
                Customer {sortKey === "customer" ? indicator(sortDir) : "↕"}
              </th>
              <th style={th} onClick={() => handleSort("total")}>
                Total {sortKey === "total" ? indicator(sortDir) : "↕"}
              </th>
              <th style={th} onClick={() => handleSort("date")}>
                Date {sortKey === "date" ? indicator(sortDir) : "↕"}
              </th>
              <th style={th}>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={empty}>
                  No orders found
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} style={row}>
                  <td style={td}>{o.id}</td>
                  <td style={td}>{o.customer}</td>
                  <td style={td}>${o.total.toLocaleString()}</td>
                  <td style={td}>{o.date}</td>
                  <td style={td}>
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function KpiCard({ title, value }: any) {
  return (
    <div style={kpiCard}>
      <div style={kpiHeader}>
        {title}
      </div>

      <div style={kpiValue}>
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, any> = {
    paid: { bg: "#dcfce7", color: "#166534" },
    pending: { bg: "#fef9c3", color: "#854d0e" },
    shipped: { bg: "#dbeafe", color: "#1e3a8a" },
    cancelled: { bg: "#fee2e2", color: "#991b1b" },
  };

  return (
    <span
      style={{
        ...badge,
        background: map[status].bg,
        color: map[status].color,
      }}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function indicator(dir: "asc" | "desc") {
  return dir === "asc" ? "↑" : "↓";
}

/* ================= STYLES ================= */

const toolbar = {
  display: "flex",
  gap: "10px",
  alignItems: "center",
  marginBottom: "12px",
  flexWrap: "wrap" as const,
};

const input = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--text)",
  width: "220px",
};

const segmented = {
  display: "flex",
  gap: "4px",
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "999px",
  padding: "4px",
};

const segBtn = {
  padding: "6px 10px",
  borderRadius: "999px",
  border: "none",
  cursor: "pointer",
  fontSize: "12px",
};

const exportBtn = {
  marginLeft: "auto",
  padding: "8px 12px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "transparent",
  color: "var(--text)",
  cursor: "pointer",
};

const tableWrap = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  overflow: "hidden",
};

const table = { width: "100%", borderCollapse: "collapse" };

const theadRow = { background: "rgba(148,163,184,0.1)" };

const th = {
  padding: "12px",
  textAlign: "left",
  cursor: "pointer",
  userSelect: "none" as const,
};

const td = { padding: "12px" };

const row = { borderTop: "1px solid var(--border)" };

const badge = {
  padding: "4px 10px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 500,
};

const empty = {
  padding: "20px",
  textAlign: "center" as const,
  opacity: 0.6,
};

const kpiRow = {
  display: "flex",
  gap: "12px",
  marginBottom: "16px",
  flexWrap: "wrap" as const,
};

const kpiCard = {
  flex: "1 1 180px",
  minWidth: "180px",
  padding: "14px",
  borderRadius: "12px",
  border: "1px solid var(--border)",
  background: "var(--card)",
  display: "flex",
  flexDirection: "column" as const,
  gap: "10px",
};

const kpiHeader = {
  minHeight: "34px", // 👈 key fix: reserves space for 1–2 lines
  fontSize: "12px",
  opacity: 0.7,
  lineHeight: "1.3",
};

const kpiValue = {
  fontSize: "18px",
  fontWeight: 600,
  marginTop: "auto", // ensures consistent baseline alignment
};