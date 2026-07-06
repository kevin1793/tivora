import { useEffect, useMemo, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";
import { formatDate } from "../../../utils/utils";
import { useSearchQueryParam } from "../../../utils/useSearchQueryParam";
import {
  getClaims,
  type Claim,
  updateClaimStatus,
  createClaim,
} from "../../claims/services/claimService";

import "../../shared/styles/page.css";

/* ================= STATES ================= */

const CLAIM_STATES: Claim["state"][] = [
  "new",
  "approved",
  "partially_paid",
  "paid",
  "denied",
];

const CLAIM_STATUS_LABELS: Record<string, string> = {
  new: "New",
  approved: "Approved",
  partially_paid: "Partially Paid",
  paid: "Paid",
  denied: "Denied",
};

const dateOptions = [
  { label: "This Month", value: "this_month" },
  { label: "Last Month", value: "last_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all" },
] as const;

/* ================= PAGE ================= */

export default function ClaimsPage() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const { can } = usePermissions();

  const [statusError, setStatusError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [dateFilter, setDateFilter] =
    useState<"this_month" | "last_month" | "this_year" | "all">("this_month");

  const [errorDetails, setErrorDetails] = useState<{
    partial: number;
    total: number;
  } | null>(null);

  const [search, setSearch] = useState("");
  useSearchQueryParam(setSearch);
  const [open, setOpen] = useState(false);

  const [claims, setClaims] = useState<Claim[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);

  const [newPartialPayment, setNewPartialPayment] = useState("");

  const [form, setForm] = useState({
    date: "",
    amount: "",
  });

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [nextStatus, setNextStatus] =
    useState<Claim["state"]>("new" as Claim["state"]);
  const q = search.toLowerCase();

  /* ================= LOAD ================= */

  useEffect(() => {
    loadClaims();
  }, []);

  async function loadClaims() {
    const data = await getClaims();
    // Sort claims by most recent date
    data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setClaims(data);
  }

  /* ================= CREATE ================= */

  function handleSort(column: string) {
  if (sortColumn === column) {
    // Toggle sort direction
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  } else {
    // Set new column and default to ascending order
    setSortColumn(column);
    setSortDirection("asc");
  }
}

  function sortClaims(claims: Claim[]) {
  if (!sortColumn || sortDirection === null) return claims;

  return claims.sort((a, b) => {
    const valueA = a[sortColumn as keyof Claim];
    const valueB = b[sortColumn as keyof Claim];

    if (valueA === valueB) return 0;

    const comparison = typeof valueA === "string" ? 
      valueA.localeCompare(valueB as string) : 
      valueA - (valueB as number);

    return sortDirection === "asc" ? comparison : -comparison;
  });
}

  async function handleCreate() {
    const amountNum = Number(form.amount);
    if (!form.date || !amountNum || amountNum <= 0) return;

    const newClaim = await createClaim({
      date: form.date,
      amount: amountNum,
    });

    setClaims((p) => [newClaim as Claim, ...p]);
    setOpen(false);
    setForm({ date: "", amount: "" });
  }

  /* ================= STATUS ================= */

  function openStatus(claim: Claim) {
    setSelectedClaim(claim);
    setNextStatus(claim.state);
    setNewPartialPayment("");
    setStatusError(null); // 👈 add this
    setShowStatusModal(true);
  }

  async function handleStatusSave() {
    if (!selectedClaim) return;

    try {
      const payment = Number(newPartialPayment);
      const isPartial = nextStatus === "partially_paid";

      if (isPartial && (!payment || payment <= 0)) {
        setStatusError("Enter partial payment amount");
        return;
      }

      await updateClaimStatus(
        selectedClaim.id,
        nextStatus,
        isPartial ? payment : undefined
      );

      await loadClaims();

      setShowStatusModal(false);
      setSelectedClaim(null);
      setNewPartialPayment("");
      setStatusError(null);
    } catch (err: any) {
      setStatusError(err.message || "Failed to update claim");
    }
  }

  /* ================= PAYMENT ================= */

  function openPayment(claim: Claim) {
    setSelectedClaim(claim);
    setNewPartialPayment("");
    setPaymentError(null); // 👈 add this
    setShowPaymentModal(true);
  }

  async function handlePaymentSave() {
    if (!selectedClaim) return;

    try {
      const payment = Number(newPartialPayment);

      if (!payment || payment <= 0) {
        setPaymentError("Enter valid payment amount");
        return;
      }

      await updateClaimStatus(
        selectedClaim.id,
        "partially_paid",
        payment
      );

      await loadClaims();

      setShowPaymentModal(false);
      setSelectedClaim(null);
      setNewPartialPayment("");
      setPaymentError(null);
    } catch (err: any) {
      setPaymentError(err.message || "Payment failed");
    }
  }

  /* ================= FILTER ================= */

  const filtered = claims.filter((c) => {
    const q = search.toLowerCase();

    const matchesSearch =
      String(c.amount).includes(q) ||
      CLAIM_STATUS_LABELS[c.state]?.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q);

    const now = new Date();
    const claimDate = new Date(c.date);

    const current = {
      month: now.getMonth(),
      year: now.getFullYear(),
    };

    const lastMonthDate = new Date(now);
    lastMonthDate.setMonth(now.getMonth() - 1);

    const lastMonth = {
      month: lastMonthDate.getMonth(),
      year: lastMonthDate.getFullYear(),
    };

    const claim = {
      month: claimDate.getMonth(),
      year: claimDate.getFullYear(),
    };

    let matchesDate = true;

    if (dateFilter === "this_month") {
      matchesDate =
        claim.month === current.month &&
        claim.year === current.year;
    }

    if (dateFilter === "last_month") {
      matchesDate =
        claim.month === lastMonth.month &&
        claim.year === lastMonth.year;
    }

    if (dateFilter === "this_year") {
      matchesDate = claim.year === current.year;
    }

    if (dateFilter === "all") {
      matchesDate = true;
    }

    return matchesSearch && matchesDate;
  });

  // const totalAmount = filtered.reduce((sum, c) => sum + (c.amount || 0), 0);

  const totalAmount = filtered.reduce((sum, c) => sum + (c.amount || 0), 0);

  const paidAmount = useMemo(() => {
    return filtered.reduce((sum, c) => {
      if (c.state === "paid") return sum + (c.amount ?? 0);
      if (c.state === "partially_paid") return sum + (c.paidAmount ?? 0);
      return sum;
    }, 0);
  }, [filtered]);


  /* ================= STATUS STYLE ================= */

  function getStatusBg(state: string) {
    switch (state) {
      case "new":
        return "rgba(148,163,184,0.15)";
      case "approved":
        return "rgba(59,130,246,0.15)";
      case "partially_paid":
        return "rgba(245,158,11,0.15)";
      case "paid":
        return "rgba(34,197,94,0.15)";
      case "denied":
        return "rgba(239,68,68,0.15)";
      default:
        return "rgba(148,163,184,0.15)";
    }
  }

  function getStatusText(state: string) {
    switch (state) {
      case "approved":
      case "paid":
        return "#22c55e";
      case "partially_paid":
        return "#f59e0b";
      case "denied":
        return "#ef4444";
      default:
        return "#94a3b8";
    }
  }

  /* ================= UI ================= */

  return (
    <div className="page">
      <h1 className="page-header">Claims</h1>

      {/* TOOLBAR */}
      <div className="page-toolbar" style={{ flexDirection: "column" }}>
  
        {/* TOP ROW */}
        <div className="toolbar-row-top">
          <input
            className="input"
            placeholder="Search claims..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "260px" }}
          />

          <button className="btn-primary add-record-btn" onClick={() => setOpen(true)}>
            + Create Claim
          </button>
        </div>

        {/* BOTTOM ROW */}
        <div className="toolbar-row-bottom">
          <div className="segmented">
            {dateOptions.map((d) => (
              <button
                key={d.value}
                className={`segmented-btn ${
                  dateFilter === d.value ? "active" : ""
                }`}
                onClick={() => setDateFilter(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* NEW TOTAL DISPLAY */}
  <div className="total-summary" style={{ fontWeight: 'bold' }}>
    Total: ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} |
    Paid: ${paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
  </div>
      </div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="table">
          <thead className="thead">
            <tr>
              <th className="th" onClick={() => handleSort("date")}>
                Date {sortColumn === "date" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th className="th" onClick={() => handleSort("amount")}>
                Amount {sortColumn === "amount" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th className="th" onClick={() => handleSort("paidAmount")}>
                Paid {sortColumn === "paidAmount" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th className="th" onClick={() => handleSort("state")}>
                Status {sortColumn === "state" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th className="th">Actions</th>
            </tr>
          </thead>

          <tbody>
  {sortClaims(filtered).map((c) => (
    <tr key={c.id} className="row">
      <td className="td">{formatDate(c.date)}</td>
      <td className="td">${c.amount}</td>
      <td className="td">
        {c.state === "paid"
          ? `$${c.amount}`
          : `$${c.paidAmount ?? 0} / $${c.amount}`}
      </td>

      <td className="td">
        <span
          className="pill"
          style={{
            background: getStatusBg(c.state),
            color: getStatusText(c.state),
          }}
        >
          {CLAIM_STATUS_LABELS[c.state] ?? c.state}
        </span>
      </td>

      <td className="td-actions">
        <button className="btn" onClick={() => openStatus(c)}>
          Status
        </button>

        {c.state === "approved" && (
          <button className="btn" onClick={() => openPayment(c)}>
            Pay
          </button>
        )}
      </td>
    </tr>
  ))}
</tbody>
        </table>
      </div>

      {/* STATUS MODAL */}
      {showStatusModal && selectedClaim && (
        <div className="overlay">
          <div className="modal">
            <h2 style={{ marginBottom: "10px" }}>Update Status</h2>

            {/* STATUS ERROR */}
            {statusError && (
              <div className="error-box">{statusError}</div>
            )}

            <select
              className="input"
              value={nextStatus}
              onChange={(e) =>
                setNextStatus(e.target.value as Claim["state"])
              }
            >
              {CLAIM_STATES.map((s) => (
                <option key={s} value={s}>
                  {CLAIM_STATUS_LABELS[s] ?? s}
                </option>
              ))}
            </select>

            {/* ✅ FIX: show input when selected OR switching to partial */}
            {nextStatus === "partially_paid" && (
              <input
                className="input"
                type="number"
                placeholder="Partial payment"
                value={newPartialPayment}
                onChange={(e) => setNewPartialPayment(e.target.value)}
              />
            )}

            <div className="modal-actions">
              <button
                className="btn"
                onClick={() => {
                  setStatusError(null);
                  setShowStatusModal(false);
                }}
              >
                Cancel
              </button>

              <button className="btn" onClick={handleStatusSave}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL */}
      {showPaymentModal && selectedClaim && (
        <div className="overlay">
          <div className="modal">
            <h2 style={{ marginBottom: "10px" }}>Partial Payment</h2>

            {/* 👇 SHOW PAYMENT ERROR HERE */}
            {paymentError && (
              <div className="error-box">{paymentError}</div>
            )}

            <input
              className="input"
              type="number"
              value={newPartialPayment}
              onChange={(e) => setNewPartialPayment(e.target.value)}
            />

            <div className="modal-actions">
              <button className="btn" onClick={handlePaymentSave}>
                Submit
              </button>

              <button
                className="btn"
                onClick={() => {
                  setShowPaymentModal(false);
                  setPaymentError(null); // reset
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {open && (
        <div className="overlay">
          <div className="modal">
            <h2 style={{ marginBottom: "10px" }}>Create Claim</h2>

            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
            />

            <input
              className="input"
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
            />

            {/* Add a status dropdown to the Create Claim modal */}
            <select
              className="input"
              value={nextStatus}  // Default the status to "new"
              onChange={(e) => setNextStatus(e.target.value as Claim["state"])}
            >
              <option>Choose Status</option>
              
              {CLAIM_STATES.map((s) => (
                <option key={s} value={s}>
                  {CLAIM_STATUS_LABELS[s] ?? s}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button className="btn" onClick={handleCreate}>
                Create
              </button>

              <button className="btn" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}