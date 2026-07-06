import { useEffect, useState,useMemo } from "react";
import {
  getInvoices,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  type Invoice,
} from "../services/invoiceService";
import { parseLocalDate } from "../../../utils/dateUtils";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";


import "../../shared/styles/page.css";

/* ================= STATUS ================= */

const STATUS_OPTIONS: Invoice["status"][] = [
  "draft",
  "sent",
  "pending",
  "paid",
  "overdue",
];

const STATUS_LABELS: Record<Invoice["status"], string> = {
  draft: "Draft",
  sent: "Sent",
  pending: "Pending Payment",
  paid: "Paid",
  overdue: "Overdue",
};

/* ================= HELPERS ================= */

function formatMoney(value: number) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getStatusStyle(status: Invoice["status"]) {
  const base = {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 500,
    border: "1px solid var(--border)",
    textTransform: "none" as const,
  };

  switch (status) {
    case "paid":
      return { ...base, background: "#dcfce7", color: "#166534" };
    case "pending":
      return { ...base, background: "#fef9c3", color: "#854d0e" };
    case "sent":
      return { ...base, background: "#dbeafe", color: "#1d4ed8" };
    case "draft":
      return { ...base, background: "#e2e8f0", color: "#334155" };
    case "overdue":
      return { ...base, background: "#fee2e2", color: "#991b1b" };
    default:
      return base;
  }
}

const statusOptions = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Overdue", value: "overdue" },
] as const;

const dateOptions = [
  { label: "This Month", value: "this_month" },
  { label: "Last Month", value: "last_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all" },
] as const;

/* ================= PAGE ================= */

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);
  const [modalMode, setModalMode] =
  useState<"edit" | "status" | null>(null);
  

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);

  const [form, setForm] = useState<{
    invoiceNumber: string;
    customer: string;
    amount: string;
    date: string;
    dueDate: string;
    notes: string;
    status: Invoice["status"];
  }>({
    invoiceNumber: "",
    customer: "",
    amount: "",
    date: "",
    dueDate: "",
    notes: "",
    status: "draft",
  });

  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] =
  useState<Invoice["status"] | "all">("all");

  const [dateFilter, setDateFilter] = useState<"this_month" | "last_month" | "this_year" | "all">("this_month");


  /* ================= LOAD ================= */

  useEffect(() => {
    loadInvoices();
  }, []);

  useEffect(() => {
  if (open && modalMode === "edit" && editing) {
    setForm({
      invoiceNumber: editing.invoiceNumber ?? "",
      customer: editing.customer ?? "",
      amount: String(editing.amount ?? ""),
      date: editing.date ?? "",
      dueDate: editing.dueDate ?? "",
      notes: editing.notes ?? "",
      status: editing.status ?? "draft",
    });
  }
}, [open, modalMode, editing]);

  async function loadInvoices() {
    const data = await getInvoices();
    console.log("Loaded invoices:", data);
    setInvoices(data);
  }

  /* ================= OPEN ================= */

  async function handleDelete(id: string) {
  const confirmDelete = window.confirm(
    "Delete this invoice? This cannot be undone."
  );

  if (!confirmDelete) return;

  await deleteInvoice(id);
  await loadInvoices();
}

  function generateInvoiceNumber() {
    return `INV-${Date.now().toString().slice(-6)}`;
  }

function openCreate() {
  setEditing(null);

  setForm({
    invoiceNumber: generateInvoiceNumber(),
    customer: "",
    amount: "",
    date: "",
    dueDate: "",
    notes: "",
    status: "draft",
  });

  setModalMode("edit");
  setOpen(true);
}

  function openEdit(inv: Invoice) {
  setEditing(inv);

  setForm({
    invoiceNumber: inv.invoiceNumber,
    customer: inv.customer,
    amount: String(inv.amount),
    date: inv.date,
    dueDate: inv.dueDate,
    notes: inv.notes || "",
    status: inv.status ?? "draft",
  });

  setModalMode("edit");
  setOpen(true);
}

  /* ================= SAVE ================= */

  async function handleSave() {
    const amountNum = Number(form.amount);

    if (
      !form.invoiceNumber ||
      !form.customer ||
      !form.date ||
      !form.dueDate ||
      !amountNum
    ) {
      setError("Fill all fields");
      return;
    }

    if (editing) {
      await updateInvoice(editing.id, {
        invoiceNumber: form.invoiceNumber,
        customer: form.customer,
        amount: amountNum,
        date: form.date,
        dueDate: form.dueDate,
        notes: form.notes,
        status: form.status,
      });
    } else {
      await createInvoice({
        invoiceNumber: form.invoiceNumber,
        customer: form.customer,
        amount: amountNum,
        date: form.date,
        dueDate: form.dueDate,
        notes: form.notes,
        status: form.status,
      });
    }

    await loadInvoices();
    setOpen(false);
    setEditing(null);
    setError(null);
  }

  /* ================= FILTER ================= */

  const q = search.toLowerCase();

const filtered = useMemo(() => {
  const now = new Date();

  return invoices
    .filter((inv) => {
    const invoiceDate = parseLocalDate(inv.date);

    const matchesSearch =
      (inv.customer || "").toLowerCase().includes(search.toLowerCase()) ||
      (inv.invoiceNumber || "").toLowerCase().includes(search.toLowerCase()) ||
      inv.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ? true : inv.status === statusFilter;

    let matchesDate = true;

    // Filtering based on the selected date filter
    if (dateFilter === "this_month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      matchesDate = invoiceDate >= startOfMonth && invoiceDate <= endOfMonth;
    }

    if (dateFilter === "last_month") {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      matchesDate = invoiceDate >= startOfLastMonth && invoiceDate <= endOfLastMonth;
    }

    if (dateFilter === "this_year") {
      matchesDate = invoiceDate.getFullYear() === now.getFullYear();
    }

    if (dateFilter === "all") {
      matchesDate = true;
    }

    return matchesSearch && matchesStatus && matchesDate;
    })
    .sort(
      (a, b) => parseLocalDate(b.date).getTime() - parseLocalDate(a.date).getTime()
    );
}, [invoices, search, statusFilter, dateFilter]);

  /* ================= UI ================= */

  return (
    <div className="page">
      <h1 className="page-header">Invoices</h1>

      {/* SEARCH */}
      <div className="page-toolbar">

  {/* LEFT SIDE */}
  <div className="toolbar-row-top">

    {/* SEARCH */}
    <input
      className="input"
      placeholder="Search invoices..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      style={{ width: "220px" }}
    />

      {/* RIGHT SIDE */}
    <button className="btn-primary add-record-btn" onClick={openCreate}>
      + Create Invoice
    </button>
  </div>

    <div className="toolbar-row-bottom">
    {/* STATUS FILTERS */}
    <div className="segmented">
      {statusOptions.map((s) => (
        <button
          key={s.value}
          className={`segmented-btn ${
            statusFilter === s.value ? "active" : ""
          }`}
          onClick={() => setStatusFilter(s.value)}
        >
          {s.label}
        </button>
      ))}
    </div>

    {/* TIMEFRAME FILTERS */}
<div className="segmented">
  {dateOptions.map((d) => (
    <button
      key={d.value}
      className={`segmented-btn ${dateFilter === d.value ? "active" : ""}`}
      onClick={() => setDateFilter(d.value)}
    >
      {d.label}
    </button>
  ))}
</div>

  </div>



</div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Created</th>
              <th>Due</th>
              <th>Updated</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} className="table-row">
                <td>{inv.invoiceNumber}</td>
                <td>{inv.customer}</td>

                {/* 💰 FORMATTED MONEY */}
                <td>${formatMoney(inv.amount)}</td>

                {/* 📅 DATES */}
                <td>{inv.date}</td>
                <td>{inv.dueDate}</td>
                <td>{inv.updatedAt ? new Date(inv.updatedAt.seconds * 1000).toLocaleDateString() : "-"}</td>

                {/* 🎯 STATUS */}
                <td>
                  <span style={getStatusStyle(inv.status)}>
                    {STATUS_LABELS[inv.status]}
                  </span>
                </td>

                {/* ⚡ ACTIONS */}
                <td>
  <div className="action-group">

    {/* EDIT */}
    <button
      className="btn-action btn-edit"
      onClick={() => {
        setEditing(inv);
        setModalMode("edit");
        setOpen(true);
      }}
    >
      Edit
    </button>

    {/* STATUS */}
    <button
      className="btn-action btn-status"
      onClick={() => {
        setEditing(inv);
        setModalMode("status");
        setOpen(true);
      }}
    >
      Status
    </button>

    {/* DELETE */}
    <button
      className="btn-action btn-delete"
      onClick={() => handleDelete(inv.id)}
    >
      Delete
    </button>

  </div>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
{/* MODAL */}
{open && (
  <div className="overlay">
    <div className="modal">

      {/* ================= EDIT MODE ================= */}
      {modalMode === "edit" && (
        <>
          <h2>Edit Invoice</h2>

          {error && <div className="error-box">{error}</div>}

          <div className="field">
            <label>Invoice Number</label>
            <input
              className="input"
              value={form.invoiceNumber}
              onChange={(e) =>
                setForm({ ...form, invoiceNumber: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Customer</label>
            <input
              className="input"
              value={form.customer}
              onChange={(e) =>
                setForm({ ...form, customer: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Amount</label>
            <input
              className="input"
              type="number"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Invoice Date</label>
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Due Date</label>
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) =>
                setForm({ ...form, dueDate: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as Invoice["status"],
                })
              }
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button className="btn" onClick={handleSave}>
              Save
            </button>

            <button
              className="btn"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </div>
        </>
      )}

      {/* ================= STATUS MODE ================= */}
      {modalMode === "status" && editing && (
        <>
          <h2>Update Status</h2>

          <div className="field">
            <label>Status</label>
            <select
              className="input"
              value={editing.status}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  status: e.target.value as Invoice["status"],
                })
              }
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button
              className="btn"
              onClick={async () => {
                await updateInvoice(editing.id, {
                  status: editing.status,
                });

                await loadInvoices();
                setOpen(false);
                setEditing(null);
                setModalMode(null);
              }}
            >
              Update
            </button>

            <button
              className="btn"
              onClick={() => {
                setOpen(false);
setModalMode(null);
setEditing(null);
              }}
            >
              Cancel
            </button>
          </div>
        </>
      )}

    </div>
  </div>
)}
    </div>
  );
}