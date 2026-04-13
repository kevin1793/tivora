import { useState } from "react";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited" | "disabled";
};

const dummyUsers: User[] = [
  { id: "1", name: "John Doe", email: "john@example.com", role: "Admin", status: "active" },
  { id: "2", name: "Sarah Smith", email: "sarah@example.com", role: "Manager", status: "active" },
  { id: "3", name: "Mike Johnson", email: "mike@example.com", role: "User", status: "invited" },
  { id: "4", name: "Anna Lee", email: "anna@example.com", role: "User", status: "disabled" },
];

export default function UsersPage() {
  const [search, setSearch] = useState("");

  const filteredUsers = dummyUsers.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Users</h1>

      {/* Search + Actions */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          placeholder="Search users..."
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
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: "var(--primary)",
            color: "white",
            cursor: "pointer",
          }}
        >
          + Add User
        </button>
      </div>

      {/* Table */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", background: "rgba(148, 163, 184, 0.1)" }}>
              <th style={{ padding: "12px" }}>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td style={{ padding: "12px", fontWeight: 500 }}>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <span style={getStatusStyle(user.status)}>
                    {user.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  const base = {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "capitalize" as const,
  };

  switch (status) {
    case "active":
      return { ...base, background: "#dcfce7", color: "#166534" };
    case "invited":
      return { ...base, background: "#fef9c3", color: "#854d0e" };
    case "disabled":
      return { ...base, background: "#fee2e2", color: "#991b1b" };
    default:
      return base;
  }
}