import { useState } from "react";

type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

const modules = ["users", "roles", "invoices", "inventory", "logs"];
const actions = ["read", "write", "manage"];

const dummyRoles: Role[] = [
  {
    id: "1",
    name: "Admin",
    description: "Full access to all modules and settings",
    permissions: [
      "users.read",
      "users.write",
      "roles.manage",
      "invoices.manage",
      "inventory.manage",
      "logs.read",
    ],
  },
];

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>(dummyRoles);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // modal state
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);

  function togglePermission(key: string) {
    setPermissions((prev) =>
      prev.includes(key)
        ? prev.filter((p) => p !== key)
        : [...prev, key]
    );
  }

  function handleCreateRole() {
    const newRole: Role = {
      id: Date.now().toString(),
      name,
      description: desc,
      permissions,
    };

    setRoles((prev) => [newRole, ...prev]);

    // reset
    setName("");
    setDesc("");
    setPermissions([]);
    setOpen(false);
  }

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "10px" }}>Roles</h1>

      {/* Top action bar */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <div />

        <button
          onClick={() => setOpen(true)}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: "var(--primary)",
            color: "white",
            cursor: "pointer",
          }}
        >
          + Create Role
        </button>
      </div>

      <div style={{ display: "flex", gap: "20px" }}>
        {/* Left roles list */}
        <div style={{ flex: 1 }}>
          {roles.map((role) => (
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

        {/* Right permissions view */}
        <div
          style={{
            flex: 1,
            padding: "16px",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            background: "var(--card)",
          }}
        >
          {selectedRole ? (
            <>
              <h2>{selectedRole.name}</h2>

              <div style={{ marginTop: "10px" }}>
                {selectedRole.permissions.map((perm) => (
                  <span
                    key={perm}
                    style={{
                      display: "inline-block",
                      margin: "4px",
                      padding: "6px 10px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      background: "rgba(37, 99, 235, 0.1)",
                      color: "var(--primary)",
                    }}
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p style={{ opacity: 0.6 }}>
              Select a role to view permissions
            </p>
          )}
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {open && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2 style={{ marginBottom: "10px" }}>Create Role</h2>

            {/* Inputs */}
            <input
              placeholder="Role name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />

            <textarea
              placeholder="Description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              style={{ ...inputStyle, height: "60px" }}
            />

            {/* Permissions */}
            <div style={{ marginTop: "10px" }}>
              <h4 style={{ marginBottom: "8px" }}>Permissions</h4>

              {modules.map((module) => (
                <div key={module} style={{ marginBottom: "10px" }}>
                  <strong style={{ fontSize: "13px" }}>{module}</strong>

                  <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                    {actions.map((action) => {
                      const key = `${module}.${action}`;
                      const active = permissions.includes(key);

                      return (
                        <button
                          key={key}
                          onClick={() => togglePermission(key)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: "999px",
                            border: "1px solid var(--border)",
                            cursor: "pointer",
                            fontSize: "12px",
                            background: active ? "var(--primary)" : "transparent",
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

            {/* Actions */}
            <div
              style={{
                marginTop: "15px",
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button onClick={() => setOpen(false)}>Cancel</button>

              <button
                onClick={handleCreateRole}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: "var(--primary)",
                  color: "white",
                  cursor: "pointer",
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

/* ================= STYLES ================= */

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
  width: "420px",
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