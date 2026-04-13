import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";

export default function SettingsPage() {
  const { theme, toggleTheme } = useContext(ThemeContext);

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
        <h3>Theme</h3>

        <button
          onClick={toggleTheme}
          style={{
            padding: "10px 14px",
            background: "var(--primary)",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Switch to {theme === "light" ? "Dark" : "Light"} Mode
        </button>
      </div>
    </div>
  );
}