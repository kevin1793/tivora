import { useState } from "react";
import { parseIntent, type IntentResult } from "../services/intentEngineService";
import { getSuggestions } from "../services/suggestionEngine";
import { MODULES } from "../registry/modules";
import type { ModuleDefinition } from "../registry/types";
import { toComparableDate } from "../../../utils/dateUtils";

/* ================= FILTERING ================= */
/* Generic over any module definition — new modules need no changes here. */

function applyFilters(
  items: any[],
  module: ModuleDefinition,
  parsed: IntentResult
) {
  return items.filter((item) => {
    let ok = true;

    if (parsed.status && module.statusField) {
      ok = ok && item[module.statusField] === parsed.status;
    }

    if (parsed.excludeStatus && module.statusField) {
      ok = ok && item[module.statusField] !== parsed.excludeStatus;
    }

    if (parsed.search) {
      const q = parsed.search.toLowerCase();

      const matchesField = module.searchFields.some((field) => {
        const value = item[field as string];
        return typeof value === "string" && value.toLowerCase().includes(q);
      });

      const matchesId = String(item.id).toLowerCase().includes(q);

      ok = ok && (matchesField || matchesId);
    }

    if (parsed.dateRange && module.dateField) {
      const date = toComparableDate(item[module.dateField as string]);
      ok =
        ok &&
        !!date &&
        date.getTime() >= parsed.dateRange.start.getTime() &&
        date.getTime() <= parsed.dateRange.end.getTime();
    }

    return ok;
  });
}

/* ================= PAGE ================= */

export default function IntentEnginePage() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [activeModule, setActiveModule] = useState<ModuleDefinition | null>(null);
  const [debug, setDebug] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);

  function updateSuggestions(value: string) {
    setSuggestions(getSuggestions(value));
    setActiveSuggestion(-1);
  }

  function chooseSuggestion(suggestion: string) {
    setInput(suggestion);
    setShowSuggestions(false);
    handleSubmit(suggestion);
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === "Enter") handleSubmit();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestion((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestion((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeSuggestion >= 0) {
        chooseSuggestion(suggestions[activeSuggestion]);
      } else {
        setShowSuggestions(false);
        handleSubmit();
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  async function handleSubmit(overrideInput?: string) {
    const query = overrideInput ?? input;
    if (!query.trim() || loading) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const parsed = parseIntent(query);
      setDebug(parsed);

      const module = parsed.moduleId
        ? MODULES.find((m) => m.id === parsed.moduleId) ?? null
        : null;

      setActiveModule(module);

      if (module) {
        const items = await module.fetch();
        setResults(applyFilters(items, module, parsed));
      } else {
        setResults([]);
      }
    } catch (err) {
      setError("Something went wrong while fetching data. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  const totalAmount =
    activeModule?.amountField &&
    results.reduce((sum, item) => sum + (Number(item[activeModule.amountField as string]) || 0), 0);

  const nounSingular = activeModule?.noun.replace(/s$/, "") ?? "record";

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
      <h1>Intent Engine</h1>

      {/* COMMAND INPUT */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <div style={{ position: "relative", flex: 1 }}>
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              updateSuggestions(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => {
              updateSuggestions(input);
              setShowSuggestions(true);
            }}
            onBlur={() => {
              // Delay so a click on a suggestion registers first.
              setTimeout(() => setShowSuggestions(false), 150);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Ask something like: show paid invoices from this year, or show active patients"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "12px",
              fontSize: "16px",
              border: "1px solid #ccc",
              borderRadius: 6,
            }}
          />

          {showSuggestions && suggestions.length > 0 && (
            <ul
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                left: 0,
                right: 0,
                zIndex: 10,
                margin: 0,
                padding: 4,
                listStyle: "none",
                background: "#fff",
                border: "1px solid #ddd",
                borderRadius: 6,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
            >
              {suggestions.map((suggestion, i) => (
                <li
                  key={suggestion}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => chooseSuggestion(suggestion)}
                  onMouseEnter={() => setActiveSuggestion(i)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 14,
                    background: i === activeSuggestion ? "#eff6ff" : "transparent",
                    color: i === activeSuggestion ? "#1d4ed8" : "#111",
                  }}
                >
                  {suggestion}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={() => handleSubmit()}
          disabled={loading}
          style={{
            padding: "12px 20px",
            fontSize: "16px",
            borderRadius: 6,
            border: "none",
            background: loading ? "#999" : "#2563eb",
            color: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Searching..." : "Run"}
        </button>
      </div>

      {/* DEBUG (DEV ONLY) */}
      {import.meta.env.DEV && debug && (
        <details style={{ marginBottom: 16 }}>
          <summary style={{ cursor: "pointer", color: "#666" }}>
            Debug: parsed intent
          </summary>
          <pre
            style={{
              background: "#f5f5f5",
              color: "#1f2937",
              padding: 12,
              borderRadius: 6,
              overflowX: "auto",
            }}
          >
            {JSON.stringify(debug, null, 2)}
          </pre>
        </details>
      )}

      {/* ERROR STATE */}
      {error && (
        <div
          style={{
            padding: 12,
            marginBottom: 16,
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: 6,
          }}
        >
          {error}
        </div>
      )}

      {/* UNKNOWN INTENT */}
      {!loading && !error && hasSearched && !activeModule && (
        <div
          style={{
            padding: 12,
            marginBottom: 16,
            background: "#fef9c3",
            color: "#854d0e",
            borderRadius: 6,
          }}
        >
          I couldn't understand that request. Try something like "show paid
          invoices from this year", "show active patients", or "show
          completed visits this month".
        </div>
      )}

      {/* LOADING STATE */}
      {loading && (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          Loading results...
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && hasSearched && activeModule && results.length === 0 && (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          No {activeModule.noun} matched your query.
        </div>
      )}

      {/* RESULTS */}
      {!loading && activeModule && results.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 4px",
              color: "#666",
              fontSize: 14,
              borderBottom: "2px solid #ddd",
            }}
          >
            <span>
              {results.length} {nounSingular}(s) found
            </span>
            {typeof totalAmount === "number" && (
              <span>Total: ${totalAmount.toFixed(2)}</span>
            )}
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
                {activeModule.columns.map((col) => (
                  <th key={col.label} style={{ padding: "8px 4px" }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  {activeModule.columns.map((col) => (
                    <td key={col.label} style={{ padding: "10px 4px" }}>
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
