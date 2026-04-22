import { useState } from "react";

type Expense = {
  id: string;
  vendor: string;
  category: string;
  amount: number;
  status: "approved" | "pending" | "rejected";
  date: string;
};

const dummyExpenses: Expense[] = [
  { id: "EXP-2001", vendor: "Amazon", category: "Office Supplies", amount: 320, status: "approved", date: "2026-01-10" },
  { id: "EXP-2002", vendor: "Uber", category: "Travel", amount: 85, status: "pending", date: "2026-01-12" },
  { id: "EXP-2003", vendor: "Delta Airlines", category: "Travel", amount: 540, status: "rejected", date: "2026-01-05" },
  { id: "EXP-2004", vendor: "Staples", category: "Office Supplies", amount: 210, status: "approved", date: "2026-01-01" },
];

export default function ExpensesPage() {
  const [search, setSearch] = useState("");

  const filtered = dummyExpenses.filter((exp) =>
    exp.vendor.toLowerCase().includes(search.toLowerCase()) ||
    exp.id.toLowerCase().includes(search.toLowerCase()) ||
    exp.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Expenses</h1>

      {/* Header actions */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          placeholder="Search expenses..."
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
          + Add Expense
        </button>
      </div>

      {/* Table */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", background: "rgba(148, 163, 184, 0.1)" }}>
              <th style={{ padding: "12px" }}>Expense</th>
              <th>Vendor</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((exp) => (
              <tr key={exp.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td style={{ padding: "12px", fontWeight: 500 }}>{exp.id}</td>
                <td>{exp.vendor}</td>
                <td>{exp.category}</td>
                <td>${exp.amount.toLocaleString()}</td>
                <td>{exp.date}</td>
                <td>
                  <span style={getStatusStyle(exp.status)}>
                    {exp.status}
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
    case "approved":
      return { ...base, background: "#dcfce7", color: "#166534" };
    case "pending":
      return { ...base, background: "#fef9c3", color: "#854d0e" };
    case "rejected":
      return { ...base, background: "#fee2e2", color: "#991b1b" };
    default:
      return base;
  }
}