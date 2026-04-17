import { usePermissions } from "../../../hooks/usePermissions";
import { useEffect, useState } from "react";
import {
  getEmployees,
  createEmployee,
  type Employee,
} from "../services/employeeService";

export default function EmployeesPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "nurse" as Employee["role"],
    rateType: "per_visit" as Employee["rateType"],
    rate: 0,
  });

  const q = search.toLowerCase();

  /* ================= LOAD EMPLOYEES ================= */

  useEffect(() => {
    loadEmployees();
  }, []);

  async function loadEmployees() {
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  }

  /* ================= FILTER ================= */

  const filteredEmployees = employees.filter((emp) => {
    const nameMatch = emp.name?.toLowerCase().includes(q);
    const emailMatch = emp.email?.toLowerCase().includes(q);
    const roleMatch = emp.role?.toLowerCase().includes(q);

    return nameMatch || emailMatch || roleMatch;
  });

  /* ================= CREATE EMPLOYEE ================= */

  function handleAddEmployeeClick() {
    if (!can("employees.write")) {
      console.log("Access denied: missing employees.write");
      return;
    }

    setOpen(true);
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      role: "nurse",
      rateType: "per_visit",
      rate: 0,
    });
  }

  async function handleCreateEmployee() {
    if (!form.name.trim()) return;
    if (!form.rate || form.rate <= 0) return;

    try {
      const newEmployee = await createEmployee({
        name: form.name,
        email: form.email,
        role: form.role,
        rateType: form.rateType,
        rate: form.rate,
        status: "active",
      });

      setEmployees((prev) => [newEmployee as Employee, ...prev]);

      resetForm();
      setOpen(false);

      console.log("Employee created:", newEmployee);
    } catch (err) {
      console.error("Failed to create employee", err);
    }
  }

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Employees</h1>

      {/* SEARCH + ACTIONS */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "15px",
        }}
      >
        <input
          placeholder="Search employees..."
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
          onClick={handleAddEmployeeClick}
          disabled={!can("employees.write")}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: can("employees.write")
              ? "var(--primary)"
              : "var(--border)",
            color: "white",
            cursor: can("employees.write") ? "pointer" : "not-allowed",
            opacity: can("employees.write") ? 1 : 0.5,
          }}
        >
          + Add Employee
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
              <th>Email</th>
              <th>Role</th>
              <th>Rate</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp.id}>
                <td style={{ padding: "12px" }}>{emp.name || "—"}</td>
                <td>{emp.email || "—"}</td>
                <td>{emp.role}</td>
                <td>
                  ${emp.rate}
                </td>
                <td>{emp.rateType}</td>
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
            <h2>Create Employee</h2>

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

            {/* EMAIL */}
            <input
              placeholder="Email (optional)"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
            />

            {/* ROLE */}
            <select
              value={form.role}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  role: e.target.value as Employee["role"],
                }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            >
              <option value="nurse">Nurse</option>
              <option value="admin">Admin</option>
              <option value="assistant">Assistant</option>
              <option value="other">Other</option>
            </select>

            {/* RATE TYPE */}
            <select
              value={form.rateType}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  rateType: e.target.value as Employee["rateType"],
                }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            >
              <option value="per_visit">Per Visit</option>
              <option value="hourly">Hourly</option>
            </select>

            {/* RATE */}
            <input
              type="number"
              placeholder="Rate"
              value={form.rate}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  rate: Number(e.target.value),
                }))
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
                onClick={handleCreateEmployee}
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