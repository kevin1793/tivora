import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";

import {
  getVisits,
  type Visit,
  updateVisitStatus,
  deleteVisit,
  updateVisit,
  createVisit,
} from "../../../modules/visits/services/visitService";

import { getEmployees } from "../../../modules/employees/services/employeeService";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";
import "../../shared/styles/page.css";


export default function VisitsPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);
  const [open, setOpen] = useState(false);

  const [visits, setVisits] = useState<Visit[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [editing, setEditing] = useState<Visit | null>(null);

  const [dateFilter, setDateFilter] =
  useState<"this_month" | "last_month" | "this_year" | "all">("this_month");

  const [form, setForm] = useState({
    employeeId: "",
    start: "",
    end: "",

    billingType: "hourly" as "hourly" | "flat",
    flatRate: "",
  });

  const q = search.toLowerCase();

  const dateOptions = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "This Year", value: "year" },
  { label: "All Time", value: "all" },
] as const;

  /* ================= LOAD ================= */

  useEffect(() => {
    loadAll();
  }, []);

  // FUNCITONS START

  function getMonthInfo(date: Date) {
  return {
    month: date.getMonth(),
    year: date.getFullYear(),
  };
}

  async function handleSaveVisit() {
    const employee = employees.find(
      (e) => e.id === form.employeeId
    );

    if (!employee) return;

    const payload = {
      employeeId: form.employeeId,
      start: form.start,
      end: form.end,

      billingType: form.billingType,
      nurseHourlyRateAtTime:
        employee.rate ?? 0,

      flatRate:
        form.billingType === "flat"
          ? Number(form.flatRate ?? 0)
          : null,
    };

    try {
      if (editing) {
        await updateVisit(editing.id, payload);

        setVisits((prev) =>
          prev.map((v) =>
            v.id === editing.id ? { ...v, ...payload } : v
          )
        );
      } else {
        const newVisit = await createVisit(payload);
        setVisits((prev) => [newVisit as Visit, ...prev]);
      }

      setOpen(false);
      setEditing(null);
      resetForm();
    } catch (err) {
      console.error(err);
    }
  }

  function calculateEndFromStart(start: string, minutes = 60) {
    const startDate = new Date(start);

    const endDate = new Date(startDate.getTime() + minutes * 60000);

    return endDate.toISOString().slice(0, 16);
  }

  async function handleDeleteVisit(id: string) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this visit? This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    await deleteVisit(id);
    setVisits((prev) => prev.filter((v) => v.id !== id));
  } catch (err) {
    console.error("Failed to delete visit", err);
  }
}

  function openEditVisit(v: Visit) {
    setForm({
      employeeId: v.employeeId,
      start: v.start,
      end: v.end,

      billingType: v.billingType ?? "hourly",
      flatRate: v.flatRate ? String(v.flatRate) : "",

      // optional notes if you have it
    });

    setEditing(v); // IMPORTANT (track editing mode)

    setOpen(true);
  }

  async function loadAll() {
    await Promise.all([loadVisits(), loadEmployees()]);
  }

  async function loadVisits() {
    try {
      const data = await getVisits();
      setVisits(data);
      console.log("Loaded visits:", data);
    } catch (err) {
      console.error("Failed to load visits", err);
    }
  }

  async function loadEmployees() {
    try {
      const data = await getEmployees();
      setEmployees(data);
      console.log("Loaded employees:", data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  }

  /* ================= CREATE ================= */

  function handleAddClick() {
    if (!can("visits.write")) return;
    setOpen(true);
  }

  function resetForm() {
    setForm({
      employeeId: "",
      start: "",
      end: "",
      billingType: "hourly",
      flatRate: "",
    });
  }

  function calculateVisitPay(v: Visit) {
    const start = new Date(v.start);
    const end = new Date(v.end);

    const minutes = Math.max(
      0,
      (end.getTime() - start.getTime()) / 60000
    );

    const hours = minutes / 60;

    if (v.billingType === "flat") {
      return v.flatRate ?? 0;
    }

    return hours * (v.nurseHourlyRateAtTime ?? 0);
  }

  async function handleCreate() {
    if (!form.employeeId || !form.start || !form.end) return;

    const employee = employees.find((e) => e.id === form.employeeId);

    if (!employee) return;

    const nurseRate = Number(employee.rate ?? 0);

    const payload = {
      employeeId: form.employeeId,
      start: form.start,
      end: form.end,

      billingType: form.billingType,

      nurseHourlyRateAtTime: nurseRate,

      flatRate:
        form.billingType === "flat"
          ? Number(form.flatRate ?? 0)
          : null,
    };

    try {
      const newVisit = await createVisit(payload);

      setVisits((prev) => [newVisit as Visit, ...prev]);

      resetForm();
      setOpen(false);
    } catch (err) {
      console.error("Failed to create visit", err);
    }
  }

  /* ================= HELPERS ================= */

  function getEmployeeName(id: string) {
    return employees.find((e) => e.id === id)?.name ?? "Unknown";
  }

  function getVisitState(v: Visit) {
    const now = new Date();
    const start = new Date(v.start);
    const end = new Date(v.end);

    if (v.status === "cancelled") return "cancelled";
    if (v.status === "completed") return "completed";
    if (now >= start && now <= end) return "in_progress";
    if (now > end) return "overdue";
    return "scheduled";
  }

  function getStatusBg(state: string) {
    switch (state) {
      case "scheduled": return "rgba(148,163,184,0.15)";
      case "in_progress": return "rgba(59,130,246,0.15)";
      case "completed": return "rgba(34,197,94,0.15)";
      case "cancelled": return "rgba(239,68,68,0.15)";
      case "overdue": return "rgba(245,158,11,0.15)";
      default: return "rgba(148,163,184,0.15)";
    }
  }

  function getStatusText(state: string) {
    switch (state) {
      case "scheduled": return "#94a3b8";
      case "in_progress": return "#3b82f6";
      case "completed": return "#22c55e";
      case "cancelled": return "#ef4444";
      case "overdue": return "#f59e0b";
      default: return "#94a3b8";
    }
  }

  /* ================= ACTIONS ================= */

  function calculateDuration(start: string, end: string) {
    if (!start || !end) return "0 min";

    const startDate = new Date(start);
    const endDate = new Date(end);

    const diffMs = endDate.getTime() - startDate.getTime();

    const minutes = Math.max(0, Math.round(diffMs / 60000));

    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return remaining
      ? `${hours}h ${remaining}m`
      : `${hours}h`;
  }

  async function startVisit(id: string) {
    await updateVisitStatus(id, "in_progress");
    loadVisits();
  }

  async function completeVisit(id: string) {
    await updateVisitStatus(id, "completed");
    loadVisits();
  }

  async function cancelVisit(id: string) {
    await updateVisitStatus(id, "cancelled");
    loadVisits();
  }

  /* ================= FILTER ================= */

const filteredVisits = visits.filter((v) => {
  const q = search.toLowerCase();

  const matchesSearch =
    getEmployeeName(v.employeeId).toLowerCase().includes(q) ||
    v.id.toLowerCase().includes(q);

  const now = new Date();
  const visitDate = new Date(v.start);

  const current = getMonthInfo(now);
  const exp = getMonthInfo(visitDate);

  const lastMonthDate = new Date(now);
  lastMonthDate.setMonth(now.getMonth() - 1);
  const lastMonth = getMonthInfo(lastMonthDate);

  let matchesDate = true;

  if (dateFilter === "this_month") {
    matchesDate =
      exp.month === current.month && exp.year === current.year;
  }

  if (dateFilter === "last_month") {
    matchesDate =
      exp.month === lastMonth.month &&
      exp.year === lastMonth.year;
  }

  if (dateFilter === "this_year") {
    matchesDate = exp.year === current.year;
  }

  if (dateFilter === "all") {
    matchesDate = true;
  }

  return matchesSearch && matchesDate;
});

  /* ================= UI ================= */

  return (
  <div className="page">
    <h1 className="page-header">Visits</h1>

    {/* TOOLBAR */}
    <div className="page-toolbar" style={{ flexDirection: "column", alignItems: "stretch" }}>
      <div className='toolbar-row-top'>

        <input
          className="input"
          placeholder="Search visits..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "250px" }}
        />
        <button
          className="btn-primary add-record-btn"
          onClick={handleAddClick}
          disabled={!can("visits.write")}
        >
          + Add Visit
        </button>
      </div>
      <div className='toolbar-row-bottom'>
        <div className="segmented">
  <button
    className={`segmented-btn ${
      dateFilter === "this_month" ? "active" : ""
    }`}
    onClick={() => setDateFilter("this_month")}
  >
    This Month
  </button>

  <button
    className={`segmented-btn ${
      dateFilter === "last_month" ? "active" : ""
    }`}
    onClick={() => setDateFilter("last_month")}
  >
    Last Month
  </button>

  <button
    className={`segmented-btn ${
      dateFilter === "this_year" ? "active" : ""
    }`}
    onClick={() => setDateFilter("this_year")}
  >
    This Year
  </button>

  <button
    className={`segmented-btn ${
      dateFilter === "all" ? "active" : ""
    }`}
    onClick={() => setDateFilter("all")}
  >
    All Time
  </button>
</div>
      </div>
    </div>

    {/* TABLE */}
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Start</th>
            <th>End</th>
            <th>Duration</th>
                <th>Pay Type</th>

            <th>Pay</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredVisits.map((v) => {

            return (
              <tr key={v.id} className="table-row">
                <td>{getEmployeeName(v.employeeId)}</td>

                <td>{formatTime(v.start)}</td>
                <td>{formatTime(v.end)}</td>
                <td>{calculateDuration(v.start, v.end)}</td>
                <td>
                  <span className="pill">
                    {v.billingType === "flat" ? "Flat" : "Hourly"}
                  </span>
                </td>
                <td>${calculateVisitPay(v).toFixed(2)}</td>
                <td>
                  <div className="action-group">
                    <button
                      className="btn-action btn-edit"
                      onClick={() => openEditVisit(v)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn-action btn-delete"
                      onClick={() => handleDeleteVisit(v.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* MODAL */}
    {open && (
      <div className="overlay">
        <div className="modal">
          <h2>Create Visit</h2>

          <label>Employee</label>
          <select
            className="input"
            value={form.employeeId}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                employeeId: e.target.value,
              }))
            }
          >
            <option value="">Select Employee</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <label>Start Date & Time</label>
          <input
            className="input"
            type="datetime-local"
            value={form.start}
            onChange={(e) => {
              const startValue = e.target.value;

              setForm((p) => ({
                ...p,
                start: startValue,
                end: calculateEndFromStart(startValue, 60),
              }));
            }}
          />

          <label>End Date & Time</label>
          <input
            className="input"
            type="datetime-local"
            value={form.end}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                end: e.target.value,
              }))
            }
          />

          <label>Duration</label>
          <input
            className="input"
            value={calculateDuration(form.start, form.end)}
            readOnly
          />

          <label>Billing Type</label>
          <select
            className="input"
            value={form.billingType}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                billingType: e.target.value as
                  | "hourly"
                  | "flat",
              }))
            }
          >
            <option value="hourly">Hourly Rate</option>
            <option value="flat">Flat Rate</option>
          </select>

          {form.billingType === "flat" && (
            <>
              <label>Flat Rate</label>
              <input
                className="input"
                type="number"
                placeholder="Enter flat visit rate"
                value={form.flatRate}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    flatRate: e.target.value,
                  }))
                }
              />
            </>
          )}

          <div className="modal-actions">
            <button
              className="btn"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
            >
              Cancel
            </button>

            <button className="btn-primary" onClick={handleSaveVisit}>
              {editing ? "Update" : "Create"}
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);
}

/* ================= TIME ================= */

function formatTime(value: string) {
  if (!value) return "—";

  return new Date(value).toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
  });
}