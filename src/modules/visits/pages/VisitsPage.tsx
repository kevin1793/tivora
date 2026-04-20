import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";

import {
  getVisits,
  type Visit,
  updateVisitStatus,
} from "../../../modules/visits/services/visitService";

import { getEmployees } from "../../../modules/employees/services/employeeService";
import { getPatients } from "../../../modules/patients/services/patientService";

export default function VisitsPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const [visits, setVisits] = useState<Visit[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);

  const q = search.toLowerCase();

  /* ================= LOAD ================= */

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    await Promise.all([
      loadVisits(),
      loadEmployees(),
      loadPatients(),
    ]);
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

  async function loadPatients() {
    try {
      const data = await getPatients();
      setPatients(data);
    } catch (err) {
      console.error("Failed to load patients", err);
    }
  }

  /* ================= HELPERS ================= */

  function getEmployeeName(id: string) {
    return employees.find((e) => e.id === id)?.name ?? "Unknown";
  }

  function getPatientName(id: string) {
    return patients.find((p) => p.id === id)?.name ?? "Unknown";
  }

  /* ================= STATUS LOGIC ================= */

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

  function getStatusColor(state: string) {
    switch (state) {
      case "scheduled":
        return "#64748b";
      case "in_progress":
        return "#3b82f6";
      case "completed":
        return "#22c55e";
      case "cancelled":
        return "#ef4444";
      case "overdue":
        return "#f59e0b";
      default:
        return "#64748b";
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
      getPatientName(v.patientId).toLowerCase().includes(q) ||
      v.status.toLowerCase().includes(q)
    );
  });

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Visits</h1>

      {/* SEARCH */}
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
            width: "250px",
          }}
        />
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
              <th>Patient</th>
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
                <tr key={v.id}>
                  <td style={{ padding: "12px" }}>
                    {getEmployeeName(v.employeeId)}
                  </td>

                  <td>{getPatientName(v.patientId)}</td>

                  <td>{formatTime(v.start)}</td>
                  <td>{formatTime(v.end)}</td>

                  {/* STATUS BADGE */}
                  <td>
                    <span
                      style={{
                        background: getStatusColor(state),
                        color: "white",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "12px",
                      }}
                    >
                      {state}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td style={{ display: "flex", gap: "6px" }}>
                    {state === "scheduled" && (
                      <button onClick={() => startVisit(v.id)}>
                        Start
                      </button>
                    )}

                    {state === "in_progress" && (
                      <button onClick={() => completeVisit(v.id)}>
                        Complete
                      </button>
                    )}

                    {state !== "completed" && state !== "cancelled" && (
                      <button onClick={() => cancelVisit(v.id)}>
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
    </div>
  );
}

/* ================= TIME FORMAT ================= */

function formatTime(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
  });
}