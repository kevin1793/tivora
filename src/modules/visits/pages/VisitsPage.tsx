import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";

import {
  getVisits,
  createVisit,
  type Visit,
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

  const [form, setForm] = useState({
    employeeId: "",
    patientId: "",
    date: "",
    duration: 0,
    status: "scheduled" as Visit["status"],
    notes: "",
  });

  const q = search.toLowerCase();

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    loadVisits();
    loadEmployees();
    loadPatients();
  }, []);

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

  /* ================= FILTER ================= */

  const filteredVisits = visits.filter((v) => {
    const employeeMatch = getEmployeeName(v.employeeId)
      .toLowerCase()
      .includes(q);

    const patientMatch = getPatientName(v.patientId)
      .toLowerCase()
      .includes(q);

    const statusMatch = v.status.toLowerCase().includes(q);

    return employeeMatch || patientMatch || statusMatch;
  });

  /* ================= CREATE ================= */

  function handleAddClick() {
    if (!can("visits.write")) {
      console.log("Access denied: missing visits.write");
      return;
    }

    setOpen(true);
  }

  function resetForm() {
    setForm({
      employeeId: "",
      patientId: "",
      date: "",
      duration: 0,
      status: "scheduled",
      notes: "",
    });
  }

  async function handleCreateVisit() {
    if (!form.employeeId || !form.patientId || !form.date) return;

    try {
      const newVisit = await createVisit({
        employeeId: form.employeeId,
        patientId: form.patientId,
        date: form.date,
        duration: form.duration,
        status: form.status,
        notes: form.notes,
      });

      setVisits((prev) => [newVisit as Visit, ...prev]);

      resetForm();
      setOpen(false);

      console.log("Visit created:", newVisit);
    } catch (err) {
      console.error("Failed to create visit", err);
    }
  }

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Visits</h1>

      {/* SEARCH + ACTIONS */}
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
              <th>Patient</th>
              <th>Date</th>
              <th>Status</th>
              <th>Duration</th>
            </tr>
          </thead>

          <tbody>
            {filteredVisits.map((v) => (
              <tr key={v.id}>
                <td style={{ padding: "12px" }}>
                  {getEmployeeName(v.employeeId)}
                </td>
                <td>{getPatientName(v.patientId)}</td>
                <td>{v.date}</td>
                <td>{v.status}</td>
                <td>{v.duration ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL ================= */}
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

            {/* EMPLOYEE */}
            <select
              value={form.employeeId}
              onChange={(e) =>
                setForm((p) => ({ ...p, employeeId: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
              }}
            >
              <option value="">Select Employee</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>

            {/* PATIENT */}
            <select
              value={form.patientId}
              onChange={(e) =>
                setForm((p) => ({ ...p, patientId: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
              }}
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* DATE */}
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) =>
                setForm((p) => ({ ...p, date: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
              }}
            />

            {/* DURATION */}
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={form.duration}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  duration: Number(e.target.value),
                }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
              }}
            />

            {/* NOTES */}
            <input
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
              }}
            />

            {/* ACTIONS */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "15px",
              }}
            >
              <button
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleCreateVisit}
                style={{
                  background: "var(--primary)",
                  color: "white",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "none",
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}