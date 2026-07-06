import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";

import {
  getPatients,
  createPatient,
  type Patient,
} from "../services/patientService";

export default function PatientsPage() {
  const { can, loading } = usePermissions();

  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);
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
    return (
      p.name?.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
    );
  });

  /* ================= PERMISSION ================= */

function handleAddClick() {
  if (loading) return;

  if (!can("patients.write")) {
    console.warn("🚫 No permission to create patients");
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

  /* ================= CREATE PATIENT ================= */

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
          style={inputStyle}
        />

        <button
  onClick={handleAddClick}
  disabled={loading}
  style={{
    ...primaryBtn,
    opacity: loading || !can("patients.write") ? 0.5 : 1,
    cursor: loading || !can("patients.write") ? "not-allowed" : "pointer",
  }}
>
  + Add Patient
</button>
      </div>

      {/* TABLE */}
      <div style={tableCard}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "rgba(148,163,184,0.1)" }}>
              <th style={th}>Name</th>
              <th style={th}>Phone</th>
              <th style={th}>Email</th>
              <th style={th}>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredPatients.map((p) => (
              <tr key={p.id}>
                <td style={td}>{p.name}</td>
                <td style={td}>{p.phone || "—"}</td>
                <td style={td}>{p.email || "—"}</td>
                <td style={td}>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= DRAWER ================= */}
      {open && (
        <div style={overlay} onClick={() => setOpen(false)}>
          <div style={drawer} onClick={(e) => e.stopPropagation()}>
            {/* HEADER */}
            <div style={drawerHeader}>
              <h2>Create Patient</h2>

              <button
                onClick={() => setOpen(false)}
                style={iconBtn}
              >
                ✕
              </button>
            </div>

            {/* FORM */}
            <div style={formGrid}>
              <input
                placeholder="Full name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                style={inputStyle}
              />

              <input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                style={inputStyle}
              />

              <input
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                style={inputStyle}
              />

              <input
                placeholder="Address"
                value={form.address}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
                style={inputStyle}
              />

              <textarea
                placeholder="Notes"
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
                style={{ ...inputStyle, minHeight: "100px" }}
              />
            </div>

            {/* ACTIONS */}
            <div style={actionRow}>
              <button
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
                style={secondaryBtn}
              >
                Cancel
              </button>

              <button onClick={handleCreatePatient} style={primaryBtn}>
                Create Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const inputStyle: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--text)",
};

const primaryBtn: React.CSSProperties = {
  background: "var(--primary)",
  color: "white",
  padding: "10px 14px",
  borderRadius: "8px",
  border: "none",
};

const secondaryBtn: React.CSSProperties = {
  background: "transparent",
  border: "1px solid var(--border)",
  padding: "10px 14px",
  borderRadius: "8px",
};

const tableCard: React.CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  overflow: "hidden",
};

const th: React.CSSProperties = {
  padding: "12px",
  textAlign: "left",
};

const td: React.CSSProperties = {
  padding: "12px",
};

const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "flex-end",
  zIndex: 1000,
};

const drawer: React.CSSProperties = {
  width: "480px",
  height: "100%",
  background: "var(--card)",
  borderLeft: "1px solid var(--border)",
  padding: "20px",
  overflowY: "auto",
};

const drawerHeader: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const iconBtn: React.CSSProperties = {
  border: "none",
  background: "transparent",
  fontSize: "18px",
  cursor: "pointer",
};

const formGrid: React.CSSProperties = {
  marginTop: "20px",
  display: "grid",
  gap: "12px",
};

const actionRow: React.CSSProperties = {
  marginTop: "20px",
  display: "flex",
  gap: "10px",
};