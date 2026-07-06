import { useState, useEffect } from "react";
import { createRole, getRoles } from "../services/roleService";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";

type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

const modules = ["users", "roles", "invoices", "inventory", "logs"];
const actions = ["read", "write", "manage"];

/* ================= HELPERS ================= */

function groupPermissions(perms: string[]) {
  const grouped: Record<string, string[]> = {};

  for (const perm of perms) {
    const [module, action] = perm.split(".");
    if (!grouped[module]) grouped[module] = [];
    grouped[module].push(action);
  }

  return grouped;
}

/* ================= PAGE ================= */

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);

  const [form, setForm] = useState({
    name: "",
    description: "",
    permissions: [] as string[],
  });

  useEffect(() => {
    async function loadRoles() {
      try {
        const data = await getRoles();
        setRoles(data);
      } catch (err) {
        console.error("Failed to load roles", err);
      }
    }

    loadRoles();
  }, []);

  const q = search.toLowerCase();

  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(q) ||
      role.description.toLowerCase().includes(q) ||
      role.id.toLowerCase().includes(q)
  );

  function togglePermission(key: string) {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  }

  function resetForm() {
    setForm({
      name: "",
      description: "",
      permissions: [],
    });
  }

  async function handleCreateRole() {
    if (!form.name.trim()) return;

    try {
      const newRole = await createRole(form);
      setRoles((prev) => [newRole, ...prev]);

      resetForm();
      setOpen(false);
    } catch (err) {
      console.error("Failed to create role", err);
    }
  }

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "10px" }}>Roles</h1>

      {/* HEADER ACTION */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          placeholder="Search roles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        <button onClick={() => setOpen(true)} style={primaryBtn}>
          + Create Role
        </button>
      </div>

      <div style={{ display: "flex", gap: "20px" }}>
        {/* LEFT LIST */}
        <div style={{ flex: 1 }}>
          {filteredRoles.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role)}
              style={{
                padding: "14px",
                marginBottom: "10px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background:
                  selectedRole?.id === role.id
                    ? "rgba(37, 99, 235, 0.08)"
                    : "var(--card)",
                cursor: "pointer",
              }}
            >
              <h3 style={{ marginBottom: "6px" }}>{role.name}</h3>
              <p style={{ fontSize: "13px", opacity: 0.7 }}>
                {role.description}
              </p>
            </div>
          ))}
        </div>

        {/* RIGHT PANEL */}
        <div style={panelStyle}>
          {selectedRole ? (
            <>
              <h2>{selectedRole.name}</h2>
              <p style={{ opacity: 0.7, fontSize: "13px" }}>
                {selectedRole.description}
              </p>

              <div style={{ marginTop: "15px" }}>
                {Object.entries(groupPermissions(selectedRole.permissions)).map(
                  ([module, actions]) => (
                    <div key={module} style={{ marginBottom: "18px" }}>
                      <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "6px" }}>
                        {module.charAt(0).toUpperCase() + module.slice(1)}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: "6px",
                          flexWrap: "wrap",
                          marginTop: "5px",
                        }}
                      >
                        {actions.map((action) => (
                          <span key={action} style={pill}>
                            {action}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </>
          ) : (
            <p style={{ opacity: 0.6 }}>Select a role to view permissions</p>
          )}
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {open && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>Create Role</h2>

            <input
              placeholder="Role name"
              value={form.name}
              onChange={(e) =>
                setForm((p) => ({ ...p, name: e.target.value }))
              }
              style={inputStyle}
            />

            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              style={{ ...inputStyle, height: "70px" }}
            />

            {/* PERMISSION MATRIX */}
            <div style={{ marginTop: "12px" }}>
              <h4>Permissions</h4>

              {modules.map((module) => (
                <div key={module} style={{ marginTop: "12px" }}>
                  <div style={{ fontSize: "13px", fontWeight: 600 }}>
                    {module.charAt(0).toUpperCase() + module.slice(1)}
                  </div>

                  <div style={permWrap}>
                    {actions.map((action) => {
                      const key = `${module}.${action}`;
                      const active = form.permissions.includes(key);

                      return (
                        <button
                          key={key}
                          onClick={() => togglePermission(key)}
                          style={{
                            ...permBtn,
                            background: active
                              ? "var(--primary)"
                              : "transparent",
                            color: active ? "#fff" : "var(--text)",
                          }}
                        >
                          {action}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* ACTIONS */}
            <div style={modalActions}>
              <button
                onClick={() => {
                  resetForm();
                  setOpen(false);
                }}
                style={ghostBtn}
              >
                Cancel
              </button>

              <button onClick={handleCreateRole} style={primaryBtn}>
                Create Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const panelStyle = {
  flex: 1,
  padding: "16px",
  borderRadius: "12px",
  border: "1px solid var(--border)",
  background: "var(--card)",
};

const pill = {
  display: "inline-block",
  padding: "6px 10px",
  borderRadius: "999px",
  fontSize: "12px",
  background: "rgba(37, 99, 235, 0.1)",
  color: "var(--primary)",
};

const overlayStyle = {
  position: "fixed" as const,
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const modalStyle = {
  background: "var(--card)",
  padding: "20px",
  borderRadius: "12px",
  width: "450px",
  border: "1px solid var(--border)",
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "8px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "transparent",
  color: "var(--text)",
};

const permWrap = {
  display: "flex",
  gap: "6px",
  flexWrap: "wrap" as const,
  marginTop: "6px",
};

const permBtn = {
  padding: "6px 10px",
  borderRadius: "999px",
  border: "1px solid var(--border)",
  cursor: "pointer",
  fontSize: "12px",
};

const modalActions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
  marginTop: "15px",
};

const primaryBtn = {
  padding: "10px 14px",
  borderRadius: "8px",
  border: "none",
  background: "var(--primary)",
  color: "#fff",
  cursor: "pointer",
};

const ghostBtn = {
  padding: "10px 14px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "transparent",
  color: "var(--text)",
  cursor: "pointer",
};