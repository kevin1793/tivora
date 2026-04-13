import { useState } from "react";

type Invoice = {
  id: string;
  customer: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  date: string;
};

const dummyInvoices: Invoice[] = [
  { id: "INV-1001", customer: "Acme Corp", amount: 1200, status: "paid", date: "2026-01-10" },
  { id: "INV-1002", customer: "Globex Inc", amount: 800, status: "pending", date: "2026-01-12" },
  { id: "INV-1003", customer: "Wayne Enterprises", amount: 5400, status: "overdue", date: "2026-01-05" },
  { id: "INV-1004", customer: "Stark Industries", amount: 3200, status: "paid", date: "2026-01-01" },
];

export default function InvoicesPage() {
  const [search, setSearch] = useState("");

  const filtered = dummyInvoices.filter((inv) =>
    inv.customer.toLowerCase().includes(search.toLowerCase()) ||
    inv.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Invoices</h1>

      {/* Header actions */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          placeholder="Search invoices..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--text)",
            width: "250px",
          }}
        />

        <button
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: "var(--primary)",
            color: "white",
            cursor: "pointer",
          }}
        >
          + Create Invoice
        </button>
      </div>

      {/* Table */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", background: "rgba(148, 163, 184, 0.1)" }}>
              <th style={{ padding: "12px" }}>Invoice</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td style={{ padding: "12px", fontWeight: 500 }}>{inv.id}</td>
                <td>{inv.customer}</td>
                <td>${inv.amount.toLocaleString()}</td>
                <td>{inv.date}</td>
                <td>
                  <span style={getStatusStyle(inv.status)}>
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  const base = {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "capitalize" as const,
  };

  switch (status) {
    case "paid":
      return { ...base, background: "#dcfce7", color: "#166534" };
    case "pending":
      return { ...base, background: "#fef9c3", color: "#854d0e" };
    case "overdue":
      return { ...base, background: "#fee2e2", color: "#991b1b" };
    default:
      return base;
  }
}