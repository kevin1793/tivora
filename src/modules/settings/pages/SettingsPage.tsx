import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";

export default function SettingsPage() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  const isDark = theme === "dark";

  return (
    <div style={{ padding: "20px" }}>
      <h1>Settings ⚙️</h1>

      <div
        style={{
          marginTop: "20px",
          padding: "16px",
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
        }}
      >
        <h3 style={{ marginBottom: "12px" }}>Theme</h3>

        {/* Toggle Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: "14px", color: "var(--text)" }}>
            {isDark ? "Dark Mode" : "Light Mode"}
          </span>

          {/* Toggle */}
          <div
            onClick={toggleTheme}
            style={{
              width: "48px",
              height: "26px",
              borderRadius: "999px",
              background: isDark ? "var(--primary)" : "rgba(148,163,184,0.4)",
              position: "relative",
              cursor: "pointer",
              transition: "background 0.2s ease",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "3px",
                left: isDark ? "24px" : "3px",
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                background: "#fff",
                transition: "all 0.2s ease",
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}