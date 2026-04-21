import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";

import {
  getVisits,
  type Visit,
  updateVisitStatus,
  createVisit,
} from "../../../modules/visits/services/visitService";

import { getEmployees } from "../../../modules/employees/services/employeeService";

export default function VisitsPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const [visits, setVisits] = useState<Visit[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [form, setForm] = useState({
    employeeId: "",
    start: "",
    end: "",
  });

  const q = search.toLowerCase();

  /* ================= LOAD ================= */

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    await Promise.all([loadVisits(), loadEmployees()]);
  }

  async function loadVisits() {
    try {
      const data = await getVisits();
      setVisits(data);
    } catch (err) {
      console.error("Failed to load visits", err);
    }
  }

  async function loadEmployees() {
    try {
      const data = await getEmployees();
      setEmployees(data);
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
    });
  }

  async function handleCreate() {
    if (!form.employeeId || !form.start || !form.end) return;

    try {
      const newVisit = await createVisit({
        employeeId: form.employeeId,
        start: form.start,
        end: form.end,
      });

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
    return (
      getEmployeeName(v.employeeId).toLowerCase().includes(q) ||
      v.status.toLowerCase().includes(q)
    );
  });

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Visits</h1>

      {/* SEARCH + ACTION */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "15px",
        }}
      >
        <input
          placeholder="Search visits..."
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
          onClick={handleAddClick}
          disabled={!can("visits.write")}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: can("visits.write")
              ? "var(--primary)"
              : "var(--border)",
            color: "white",
            cursor: can("visits.write") ? "pointer" : "not-allowed",
            opacity: can("visits.write") ? 1 : 0.5,
          }}
        >
          + Add Visit
        </button>
      </div>

      {/* TABLE */}
      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "rgba(148,163,184,0.1)" }}>
              <th style={{ padding: "12px" }}>Employee</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredVisits.map((v) => {
              const state = getVisitState(v);

              return (
                <tr
                  key={v.id}
                  style={{
                    borderTop: "1px solid var(--border)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "rgba(148,163,184,0.05)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <td style={{ padding: "12px" }}>
                    {getEmployeeName(v.employeeId)}
                  </td>

                  <td>{formatTime(v.start)}</td>
                  <td>{formatTime(v.end)}</td>

                  {/* STATUS PILL */}
                  <td>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 500,
                        background: getStatusBg(state),
                        color: getStatusText(state),
                        border: "1px solid var(--border)",
                      }}
                    >
                      {state.replace("_", " ")}
                    </span>
                  </td>

                  {/* ACTION BUTTONS */}
                  <td style={{ display: "flex", gap: "6px", padding: "12px" }}>
                    {state === "scheduled" && (
                      <button
                        style={actionPrimary}
                        onClick={() => startVisit(v.id)}
                      >
                        Start
                      </button>
                    )}

                    {state === "in_progress" && (
                      <button
                        style={actionPrimary}
                        onClick={() => completeVisit(v.id)}
                      >
                        Complete
                      </button>
                    )}

                    {state !== "completed" && state !== "cancelled" && (
                      <button
                        style={actionDanger}
                        onClick={() => cancelVisit(v.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {open && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "420px",
              background: "var(--card)",
              padding: "20px",
              borderRadius: "12px",
              border: "1px solid var(--border)",
            }}
          >
            <h2>Create Visit</h2>

            <select
              value={form.employeeId}
              onChange={(e) =>
                setForm((p) => ({ ...p, employeeId: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            >
              <option value="">Select Employee</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>

            <input
              type="datetime-local"
              value={form.start}
              onChange={(e) =>
                setForm((p) => ({ ...p, start: e.target.value }))
              }
              style={inputStyle}
            />

            <input
              type="datetime-local"
              value={form.end}
              onChange={(e) =>
                setForm((p) => ({ ...p, end: e.target.value }))
              }
              style={inputStyle}
            />

            <div style={modalActions}>
              <button
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </button>

              <button style={primaryBtn} onClick={handleCreate}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
};

const modalActions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
  marginTop: "15px",
};

const primaryBtn = {
  background: "var(--primary)",
  color: "white",
  padding: "8px 12px",
  borderRadius: "8px",
  border: "none",
};

const actionPrimary = {
  padding: "6px 10px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--text)",
  cursor: "pointer",
  fontSize: "12px",
};

const actionDanger = {
  padding: "6px 10px",
  borderRadius: "8px",
  border: "1px solid rgba(239,68,68,0.3)",
  background: "rgba(239,68,68,0.1)",
  color: "#ef4444",
  cursor: "pointer",
  fontSize: "12px",
};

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