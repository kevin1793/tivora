import { useState } from "react";

type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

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
  {
    id: "2",
    name: "Manager",
    description: "Can manage operations but not system settings",
    permissions: [
      "users.read",
      "invoices.read",
      "invoices.write",
      "inventory.read",
      "inventory.write",
    ],
  },
  {
    id: "3",
    name: "User",
    description: "Basic access to assigned modules",
    permissions: [
      "invoices.read",
      "inventory.read",
    ],
  },
];

export default function RolesPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Roles</h1>

      <div style={{ display: "flex", gap: "20px" }}>
        
        {/* Left: Roles list */}
        <div style={{ flex: 1 }}>
          {dummyRoles.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role)}
              style={{
                padding: "14px",
                marginBottom: "10px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background:
                  selectedRole?.id === role.id ? "rgba(37, 99, 235, 0.08)" : "var(--card)",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              <h3 style={{ marginBottom: "6px" }}>{role.name}</h3>
              <p style={{ fontSize: "13px", opacity: 0.7 }}>
                {role.description}
              </p>
            </div>
          ))}
        </div>

        {/* Right: Permissions view */}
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
              <h2 style={{ marginBottom: "10px" }}>
                {selectedRole.name} Permissions
              </h2>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {selectedRole.permissions.map((perm) => (
                  <span
                    key={perm}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      background: "rgba(37, 99, 235, 0.1)",
                      color: "var(--primary)",
                      border: "1px solid rgba(37, 99, 235, 0.2)",
                    }}
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p style={{ opacity: 0.6 }}>Select a role to view permissions</p>
          )}
        </div>
      </div>
    </div>
  );
}