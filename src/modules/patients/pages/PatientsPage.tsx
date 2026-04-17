import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";

import {
  getPatients,
  createPatient,
  type Patient,
} from "../services/patientService";

export default function PatientsPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const [patients, setPatients] = useState<Patient[]>([]);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });

  const q = search.toLowerCase();

  /* ================= LOAD PATIENTS ================= */

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      const data = await getPatients();
      setPatients(data);
    } catch (err) {
      console.error("Failed to load patients", err);
    }
  }

  /* ================= FILTER ================= */

  const filteredPatients = patients.filter((p) => {
    const nameMatch = p.name?.toLowerCase().includes(q);
    const phoneMatch = p.phone?.toLowerCase().includes(q);
    const emailMatch = p.email?.toLowerCase().includes(q);

    return nameMatch || phoneMatch || emailMatch;
  });

  /* ================= CREATE ================= */

  function handleAddClick() {
    if (!can("patients.write")) {
      console.log("Access denied: missing patients.write");
      return;
    }

    setOpen(true);
  }

  function resetForm() {
    setForm({
      name: "",
      phone: "",
      email: "",
      address: "",
      notes: "",
    });
  }

  async function handleCreatePatient() {
    if (!form.name.trim()) return;

    try {
      const newPatient = await createPatient({
        name: form.name,
        phone: form.phone,
        email: form.email,
        address: form.address,
        notes: form.notes,
        status: "active",
      });

      setPatients((prev) => [newPatient as Patient, ...prev]);

      resetForm();
      setOpen(false);

      console.log("Patient created:", newPatient);
    } catch (err) {
      console.error("Failed to create patient", err);
    }
  }

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Patients</h1>

      {/* SEARCH + ACTIONS */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "15px",
        }}
      >
        <input
          placeholder="Search patients..."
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
          disabled={!can("patients.write")}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: can("patients.write")
              ? "var(--primary)"
              : "var(--border)",
            color: "white",
            cursor: can("patients.write") ? "pointer" : "not-allowed",
            opacity: can("patients.write") ? 1 : 0.5,
          }}
        >
          + Add Patient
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
              <th style={{ padding: "12px" }}>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredPatients.map((p) => (
              <tr key={p.id}>
                <td style={{ padding: "12px" }}>{p.name}</td>
                <td>{p.phone || "—"}</td>
                <td>{p.email || "—"}</td>
                <td>{p.status}</td>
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
            <h2>Create Patient</h2>

            {/* NAME */}
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm((p) => ({ ...p, name: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
            />

            {/* PHONE */}
            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
            />

            {/* EMAIL */}
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            />

            {/* ADDRESS */}
            <input
              placeholder="Address"
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            />

            {/* NOTES */}
            <input
              placeholder="Notes"
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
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
                onClick={handleCreatePatient}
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