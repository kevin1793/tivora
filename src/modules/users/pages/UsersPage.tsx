import { usePermissions } from "../../../hooks/usePermissions";
import { useEffect, useState } from "react";
import { getUsers, createUser, type User } from "../services/userService";
import { getRoles } from "../../roles/services/roleService";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";

export default function UsersPage() {
  const { can } = usePermissions();

  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);
  const [open, setOpen] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    roleId: "",
  });

  const q = search.toLowerCase();

  /* ================= LOAD USERS ================= */

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  async function loadUsers() {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to load users", err);
    }
  }

  async function loadRoles() {
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (err) {
      console.error("Failed to load roles", err);
    }
  }

  /* ================= ROLE HELPERS ================= */

  function getRoleName(roleId: string) {
    return roles.find((r) => r.id === roleId)?.name ?? "Unknown";
  }

  /* ================= FILTER ================= */

  const filteredUsers = users.filter((user) => {
    const emailMatch = user.email?.toLowerCase().includes(q);
    const roleMatch = getRoleName(user.roleId)
      ?.toLowerCase()
      .includes(q);
    const idMatch = user.id.toLowerCase().includes(q);

    return emailMatch || roleMatch || idMatch;
  });

  /* ================= CREATE USER ================= */

  function handleAddUserClick() {
    console.log("CLICKED ADD USER");

    if (!can("users.write")) {
      console.log("Access denied: missing users.write");
      return;
    }

    setOpen(true);
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      roleId: "",
    });
  }

  async function handleCreateUser() {
    if (!form.email.trim() || !form.roleId) return;

    try {
      const newUser = await createUser({
        name: form.name,
        email: form.email,
        roleId: form.roleId,
        status: "invited",
      });

      setUsers((prev) => [newUser as User, ...prev]);

      resetForm();
      setOpen(false);

      console.log("User created:", newUser);
    } catch (err) {
      console.error("Failed to create user", err);
    }
  }

  /* ================= UI ================= */

  return (
    <div style={{ padding: "10px" }}>
      <h1 style={{ marginBottom: "20px" }}>Users</h1>

      {/* SEARCH + ACTIONS */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "15px",
        }}
      >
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
          onClick={handleAddUserClick}
          disabled={!can("users.write")}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: can("users.write")
              ? "var(--primary)"
              : "var(--border)",
            color: "white",
            cursor: can("users.write") ? "pointer" : "not-allowed",
            opacity: can("users.write") ? 1 : 0.5,
          }}
        >
          + Add User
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
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td style={{ padding: "12px" }}>
                  {user.name || "—"}
                </td>
                <td>{user.email}</td>
                <td>{getRoleName(user.roleId)}</td>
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
            <h2>Create User</h2>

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
                border: "1px solid var(--border)",
              }}
            />

            {/* ROLE SELECT */}
            <select
              value={form.roleId}
              onChange={(e) =>
                setForm((p) => ({ ...p, roleId: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "8px",
              }}
            >
              <option value="">Select Role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>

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
                onClick={handleCreateUser}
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