import { useEffect, useMemo, useState } from "react";
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  type Expense,
} from "../services/expenseService";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";

import "../../shared/styles/page.css";

/* ================= CONSTANTS ================= */

const STATUS_OPTIONS: Expense["status"][] = [
  "pending",
  "approved",
  "rejected",
  "reimbursed",
];

const CATEGORY_LABELS = {
  software: "Software",
  subscriptions: "Subscriptions",
  rent: "Rent / Housing",
  food: "Food & Dining",
  utilities: "Utilities",
  transport: "Transport",
  electronics: "Electronics",
  medical: "Medical / Health",
  travel: "Travel",
  marketing: "Marketing",
  entertainment: "Entertainment",
  insurance: "Insurance",
  gifts: "Gifts & Donations",
  other: "Other",
} as const;

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABELS) as Array<
  keyof typeof CATEGORY_LABELS
>;

const STATUS_LABELS: Record<Expense["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  reimbursed: "Reimbursed",
};

/* ================= PAGE ================= */

export default function ExpensesPage() {

  const [sortField, setSortField] = useState<
  "title" | "category" | "amount" | "date"
>("date");

const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [statusFilter, setStatusFilter] =
  useState<Expense["status"] | "all">("all");

  const [categoryFilter, setCategoryFilter] =
    useState<Expense["category"] | "all">("all");

  const [dateFilter, setDateFilter] = useState<
  "this_month" | "last_month" | "this_year" | "all"
>("this_month");

    const statusOptions = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Reimbursed", value: "reimbursed" },
  ] as const;

  const categoryOptions = [
    { label: "All", value: "all" },
    { label: "Software", value: "software" },
    { label: "Subscriptions", value: "subscriptions" },
    { label: "Rent", value: "rent" },
    { label: "Marketing", value: "marketing" },
    { label: "Travel", value: "travel" },
    { label: "Other", value: "other" },
  ] as const;

  const dateOptions = [
  { label: "This Month", value: "this_month" },
  { label: "Last Month", value: "last_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all" },
] as const;

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    status: "pending",
    date: "",
    notes: "",

    recurring: false,
    frequency: "monthly",

    startDate: "",
    endDate: "",
  });

  const [error, setError] = useState<string | null>(null);

  /* ================= LOAD ================= */

  useEffect(() => {
    loadExpenses();
  }, []);


  // START FUNCTIONS

  function handleSort(field: typeof sortField) {
  if (sortField === field) {
    setSortDirection(sortDirection === "asc" ? "desc" : "asc");
  } else {
    setSortField(field);
    setSortDirection("asc");
  }
}

function getSortArrow(field: typeof sortField) {
  if (sortField !== field) return "";
    return sortDirection === "asc" ? " ↑" : " ↓";
  }

    const filteredAndSorted = useMemo(() => {
    const now = new Date();

  const getMonthRange = (date: Date) => {
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
    };
  };

  const current = getMonthRange(now);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = getMonthRange(lastMonthDate);

const filtered = expenses.filter((e) => {
  const expenseDate = new Date(e.date);

  const matchesSearch =
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    categoryFilter === "all"
      ? true
      : categoryFilter === "subscriptions"
      ? e.category === "subscriptions" || e.recurring === true
      : e.category === categoryFilter;

  let matchesDate = true;

  const current = new Date();
  const currentMonth = current.getMonth();
  const currentYear = current.getFullYear();

  const expenseMonth = expenseDate.getMonth();
  const expenseYear = expenseDate.getFullYear();

  if (dateFilter === "this_month") {
    matchesDate =
      expenseMonth === currentMonth &&
      expenseYear === currentYear;
  }

  if (dateFilter === "last_month") {
    const last = new Date(currentYear, currentMonth - 1, 1);

    matchesDate =
      expenseMonth === last.getMonth() &&
      expenseYear === last.getFullYear();
  }

  if (dateFilter === "this_year") {
    matchesDate = expenseYear === currentYear;
  }

  if (dateFilter === "all") {
    matchesDate = true;
  }

  return matchesSearch && matchesCategory && matchesDate;
});

  return [...filtered].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortField) {
      case "date":
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
        break;

      case "amount":
        aValue = a.amount;
        bValue = b.amount;
        break;

      case "title":
        aValue = a.title.toLowerCase();
        bValue = b.title.toLowerCase();
        break;

      case "category":
        aValue = a.category;
        bValue = b.category;
        break;

      default:
        return 0;
    }

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });
}, [expenses, search, statusFilter, categoryFilter, dateFilter, sortField, sortDirection]);

  async function loadExpenses() {
  const data = await getExpenses();

  const now = new Date();

for (const exp of data) {
  if (exp.recurring && exp.recurrence?.nextDate) {
    const now = new Date();
    const next = new Date(exp.recurrence.nextDate);

    const start = new Date(exp.recurrence.startDate);
    const end = exp.recurrence.endDate
      ? new Date(exp.recurrence.endDate)
      : null;

    const beforeStart = next < start;
    const afterEnd = end && next > end;

    if (next <= now && !beforeStart && !afterEnd) {
      // create instance
      await createExpense({
        title: exp.title,
        amount: exp.amount,
        category: exp.category,
        status: "pending",
        date: exp.recurrence.nextDate,
        notes: exp.notes,
        recurring: false,
      });

      // advance next date
      const updatedNext = getNextDate(
        exp.recurrence.nextDate,
        exp.recurrence.frequency
      );

      await updateExpense(exp.id, {
        ...exp,
        recurrence: {
          ...exp.recurrence,
          nextDate: updatedNext,
        },
      });
    }
  }
}

  // reload fresh data after processing
  const updated = await getExpenses();
  setExpenses(updated);
}

  /* ================= OPEN ================= */
function formatFrequency(freq: string) {
  if (freq === "weekly") return "Weekly";
  if (freq === "monthly") return "Monthly";
  if (freq === "yearly") return "Yearly";
  return freq;
}
  function getNextDate(date: string, frequency: "weekly" | "monthly" | "yearly") {
    const d = new Date(date);

    if (frequency === "weekly") {
      d.setDate(d.getDate() + 7);
    }

    if (frequency === "monthly") {
      d.setMonth(d.getMonth() + 1);
    }

    if (frequency === "yearly") {
      d.setFullYear(d.getFullYear() + 1);
    }

    return d.toISOString().split("T")[0];
  }

  function openCreate() {
    setEditing(null);

    setForm({
      title: "",
      amount: "",
      category: "",
      status: "pending",
      date: "",
      notes: "",
      recurring: false,
      frequency: "",
      startDate: "",
      endDate: "",
    });

    setOpen(true);
  }

  function openEdit(exp: Expense) {
    setEditing(exp);

    setForm({
  title: exp.title,
  amount: String(exp.amount),
  category: exp.category,
  status: exp.status,
  date: exp.date,
  notes: exp.notes || "",

  recurring: exp.recurring || false,
  frequency: exp.recurrence?.frequency || "monthly",

  startDate: exp.recurrence?.startDate || exp.date,
  endDate: exp.recurrence?.endDate || "",
});

    setOpen(true);
  }

  /* ================= SAVE ================= */

  async function handleSave() {
    const amountNum = Number(form.amount);

    if (!form.title || !amountNum || !form.date) {
      setError("Fill required fields");
      return;
    }

    const payload = {
  title: form.title,
  amount: amountNum,
  category: form.category as Expense["category"],
  status: form.status as Expense["status"],
  date: form.date,
  notes: form.notes,

  recurring: form.recurring,

  ...(form.recurring && {
    recurrence: {
      frequency: form.frequency as "weekly" | "monthly" | "yearly",
      startDate: form.startDate,
      nextDate: form.startDate,
      ...(form.endDate && { endDate: form.endDate }),
    },
  }),
};

    if (editing) {
      await updateExpense(editing.id, payload);
    } else {
      await createExpense(payload);
    }

    await loadExpenses();
    setOpen(false);
    setEditing(null);
    setError(null);
  }

  /* ================= DELETE ================= */

  async function handleDelete(id: string) {
    await deleteExpense(id);
    await loadExpenses();
  }

  /* ================= FILTER ================= */

const filtered = useMemo(() => {
  const now = new Date();

  return expenses.filter((e) => {
    const expenseDate = new Date(e.date);

    /* ================= SEARCH ================= */
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase());

    /* ================= STATUS ================= */
    const matchesStatus =
      statusFilter === "all" ? true : e.status === statusFilter;

    /* ================= CATEGORY ================= */
    const matchesCategory =
      categoryFilter === "all" ? true : e.category === categoryFilter;

    /* ================= DATE ================= */
    let matchesDate = true;

    if (dateFilter === "7d") {
      const cutoff = new Date();
      cutoff.setDate(now.getDate() - 7);
      matchesDate = expenseDate >= cutoff;
    }

    if (dateFilter === "30d") {
      const cutoff = new Date();
      cutoff.setDate(now.getDate() - 30);
      matchesDate = expenseDate >= cutoff;
    }

    if (dateFilter === "year") {
      matchesDate = expenseDate.getFullYear() === now.getFullYear();
    }

    return matchesSearch && matchesStatus && matchesCategory && matchesDate;
  });
}, [expenses, search, statusFilter, categoryFilter, dateFilter]);

  /* ================= UI ================= */

  return (
    <div className="page">
      <h1 className="page-header">Expenses</h1>

{/* ================= TOOLBAR ================= */}
<div className="page-toolbar" style={{ flexDirection: "column", alignItems: "stretch" }}>

  {/* ROW 1 */}
  <div className='toolbar-row-top'>
    
    <input
      className="input"
      placeholder="Search expenses..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      style={{ width: "260px" }}
    />

    <div style={{ marginLeft: "auto" }}>
      <button className="btn-primary" onClick={openCreate}>
        + Add Expense
      </button>
    </div>

  </div>

  {/* ROW 2 */}
  <div className="toolbar-row-bottom">

    {/* STATUS */}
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

    {/* CATEGORY */}
    <div className="segmented">
      {categoryOptions.map((c) => (
        <button
          key={c.value}
          className={`segmented-btn ${
            categoryFilter === c.value ? "active" : ""
          }`}
          onClick={() => setCategoryFilter(c.value)}
        >
          {c.label}
        </button>
      ))}
    </div>

    {/* TIMEFRAME */}
    <div className="segmented">
      {dateOptions.map((d) => (
        <button
          key={d.value}
          className={`segmented-btn ${
            dateFilter === d.value ? "active" : ""
          }`}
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
    <th onClick={() => handleSort("title")} style={{ cursor: "pointer" }}>
      Title{getSortArrow("title")}
    </th>

    <th
      onClick={() => handleSort("category")}
      style={{ cursor: "pointer" }}
    >
      Category{getSortArrow("category")}
    </th>

    <th
      onClick={() => handleSort("amount")}
      style={{ cursor: "pointer" }}
    >
      Amount{getSortArrow("amount")}
    </th>

    <th
      onClick={() => handleSort("date")}
      style={{ cursor: "pointer" }}
    >
      Date{getSortArrow("date")}
    </th>

    <th>Recurring</th>
    <th>Actions</th>
  </tr>
</thead>

          <tbody>
            {filteredAndSorted.map((e) => (
              <tr key={e.id} className="table-row">
                <td>{e.title}</td>
                <td>{CATEGORY_LABELS[e.category]}</td>
                <td>${e.amount.toFixed(2)}</td>
                <td>{e.date}</td>

                {/* <td> */}
                  {/* <span className="pill">{STATUS_LABELS[e.status]}</span> */}
                {/* </td> */}

                <td>
                  {e.recurring && e.recurrence ? (
                    <div className="recurring-cell">
                      <div className="recurring-meta">
                        {formatFrequency(e.recurrence.frequency)}
                        {" • "} {e.recurrence.startDate}
                        {e.recurrence.endDate && (
                          <>{" • "}ends {e.recurrence.endDate || 'Never'}</>
                        )}
                      </div>
                    </div>
                  ) : (
                    "-"
                  )}
                </td>

                <td>
                  <div className="action-group">
                    <button
                      className="btn-action btn-edit"
                      onClick={() => openEdit(e)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn-action btn-delete"
                      onClick={() => handleDelete(e.id)}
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
      {open && (
        <div className="overlay">
          <div className="modal">
            <h2>{editing ? "Edit Expense" : "Create Expense"}</h2>

            {error && <div className="error-box">{error}</div>}

            <label className="label">Title</label>
            <input
              className="input"
              placeholder="e.g. Figma subscription"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <label className="label">Amount</label>
            <input
              className="input"
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />

            <label className="label">Date</label>
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({
                  ...form,
                  date: e.target.value,
                  startDate: e.target.value,
                })
              }
            />

            <label className="label">Category</label>

            <select
              className="input"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              <option value="" disabled>
                Select a category
              </option>

              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>

            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-btn ${form.recurring ? "active" : ""}`}
                onClick={() =>
                  setForm({ ...form, recurring: !form.recurring })
                }
              >
                {form.recurring ? "Recurring: On" : "Recurring: Off"}
              </button>
            </div>

            {form.recurring && (
              <>
                <label className="label" style={{ paddingTop: "10px" }}>
                  Frequency
                </label>
                <select
                  className="input"
                  value={form.frequency}
                  onChange={(e) =>
                    setForm({ ...form, frequency: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Select a frequency
                  </option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>

                <label className="label">Start Date</label>
                <input
                  className="input"
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                />

                <label className="label">End Date (optional)</label>
                <input
                  className="input"
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                />
              </>
            )}

            <div className="modal-actions">
              <button className="btn" onClick={handleSave}>
                Save
              </button>

              <button className="btn" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}