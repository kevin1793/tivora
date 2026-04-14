import { useState, useContext } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { login } from "../auth";
import { AuthContext } from "../AuthProvider";

export default function Login() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🚫 Already logged in → go to dashboard
  if (user) return <Navigate to="/" />;

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
      }}
    >
      <div
        style={{
          width: "360px",
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "16px",
          padding: "24px",
        }}
      >
        {/* HEADER */}
        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ margin: 0 }}>Welcome back</h2>
          <p style={{ fontSize: "13px", opacity: 0.6 }}>
            Sign in to continue to your dashboard
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div
            style={{
              marginBottom: "12px",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ef4444",
              color: "#ef4444",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {/* EMAIL */}
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            background: "transparent",
            color: "var(--text)",
            fontSize: "13px",
          }}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "14px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            background: "transparent",
            color: "var(--text)",
            fontSize: "13px",
          }}
        />

        {/* BUTTON */}
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--text)",
            cursor: "pointer",
            fontWeight: 600,
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </div>
    </div>
  );
}