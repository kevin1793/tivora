import { TextAlignCenter } from "lucide-react";
import { useState } from "react";

type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
  status: "in_stock" | "low" | "out";
  updated: string;
};

const dummyInventory: InventoryItem[] = [
  { id: "INV-3001", name: "Wireless Mouse", sku: "WM-001", stock: 120, price: 25, status: "in_stock", updated: "2026-01-10" },
  { id: "INV-3002", name: "Mechanical Keyboard", sku: "MK-002", stock: 15, price: 120, status: "low", updated: "2026-01-12" },
  { id: "INV-3003", name: "USB-C Cable", sku: "UC-003", stock: 0, price: 10, status: "out", updated: "2026-01-05" },
  { id: "INV-3004", name: "Laptop Stand", sku: "LS-004", stock: 45, price: 40, status: "in_stock", updated: "2026-01-01" },
];

const thStyle = {
  // padding: "12px",
  cursor: "pointer",

  userSelect: "none" as const,
};

const thStyleNonClick = {
  paddingTop: "12px",
  paddingBottom: "12px",
  userSelect: "none" as const,
};

export default function InventoryPage() {
  const [sortKey, setSortKey] = useState<keyof InventoryItem>("updated");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "in_stock" | "low" | "out">("all");

  function getSortIndicator(key: keyof InventoryItem) {
    if (sortKey !== key) return "↕";
    return sortDir === "asc" ? "↑" : "↓";
  }

  const filtered = dummyInventory
  .filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      stockFilter === "all" ? true : item.status === stockFilter;

    return matchesSearch && matchesFilter;
  })
  .sort((a, b) => {
    let aVal = a[sortKey];
    let bVal = b[sortKey];

    // normalize dates
    if (sortKey === "updated") {
      aVal = new Date(aVal as string).getTime();
      bVal = new Date(bVal as string).getTime();
    }

    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDir === "asc" ? aVal - bVal : bVal - aVal;
    }

    return sortDir === "asc"
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });
  

  function handleSort(key: keyof InventoryItem) {
    if (key === sortKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Inventory</h1>

      {/* Header actions */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
        <input
          placeholder="Search inventory..."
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
          + Add Item
        </button>
      </div>

      {/* Stock Filter */}
      {/* Stock Filter (Modern Segmented Buttons) */}
    <div
      style={{
        display: "inline-flex",
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "999px",
        padding: "4px",
        marginBottom: "15px",
        gap: "4px",
      }}
    >
      {[
        { label: "All", value: "all" },
        { label: "In Stock", value: "in_stock" },
        { label: "Low", value: "low" },
        { label: "Out of Stock", value: "out" },
      ].map((option) => {
        const active = stockFilter === option.value;

        return (
          <button
            key={option.value}
            onClick={() => setStockFilter(option.value as any)}
            style={{
              padding: "6px 12px",
              borderRadius: "999px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 500,
              transition: "all 0.15s ease",
              background: active ? "var(--primary)" : "transparent",
              color: active ? "#fff" : "var(--text)",
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>

      {/* Table */}
      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse",paddingLeft: "12px", }}>
          <thead>
            <tr style={{ textAlign: "left", paddingRight: "12px", background: "rgba(148, 163, 184, 0.1)" }}>
              <th style={{ ...thStyle, paddingLeft: "12px" }} onClick={() => handleSort("id")}>
                Item {getSortIndicator("id")}
              </th>

              <th style={thStyle} onClick={() => handleSort("name")}>
                Name {getSortIndicator("name")}
              </th>

              <th style={thStyle} onClick={() => handleSort("sku")}>
                SKU {getSortIndicator("sku")}
              </th>

              <th style={thStyle} onClick={() => handleSort("stock")}>
                Stock {getSortIndicator("stock")}
              </th>

              <th style={thStyle} onClick={() => handleSort("price")}>
                Price {getSortIndicator("price")}
              </th>

              <th style={thStyle} onClick={() => handleSort("updated")}>
                Last Updated {getSortIndicator("updated")}
              </th>
              <th style={thStyleNonClick}>
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td style={{ padding: "12px", fontWeight: 500 }}>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.sku}</td>
                <td>{item.stock}</td>
                <td>${item.price.toLocaleString()}</td>
                <td>{item.updated}</td>
                <td>
                  <span style={getStatusStyle(item.status)}>
                    {formatStatus(item.status)}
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

function formatStatus(status: string) {
  switch (status) {
    case "in_stock":
      return "in stock";
    case "low":
      return "low";
    case "out":
      return "out of stock";
    default:
      return status;
  }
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
    case "in_stock":
      return { ...base, background: "#dcfce7", color: "#166534" };
    case "low":
      return { ...base, background: "#fef9c3", color: "#854d0e" };
    case "out":
      return { ...base, background: "#fee2e2", color: "#991b1b" };
    default:
      return base;
  }
}