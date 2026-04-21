import { useEffect, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";
import { formatDate } from "../../../utils/utils";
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

/* ================= PAGE ================= */

export default function ClaimsPage() {

  const { can } = usePermissions();

const [statusError, setStatusError] = useState<string | null>(null);
const [paymentError, setPaymentError] = useState<string | null>(null);

const [errorDetails, setErrorDetails] = useState<{
  partial: number;
  total: number;
} | null>(null);

  const [search, setSearch] = useState("");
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
    setClaims(data);
  }

  /* ================= CREATE ================= */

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

  const filtered = claims.filter(
    (c) =>
      String(c.amount).includes(q) ||
      CLAIM_STATUS_LABELS[c.state]?.toLowerCase().includes(q)
  );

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
      <div className="page-toolbar">
        <input
          className="input"
          placeholder="Search claims..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="btn-primary" onClick={() => setOpen(true)}>
          + Create Claim
        </button>
      </div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="table">
          <thead className="thead">
            <tr>
              <th className="th">Date</th>
              <th className="th">Amount</th>
              <th className="th">Paid</th>
              <th className="th">Status</th>
              <th className="th">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((c) => (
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
{/* STATUS MODAL */}
{showStatusModal && selectedClaim && (
  <div className="overlay">
    <div className="modal">
      <h2 style={{ marginBottom: "10px" }}>Update Status</h2>

      {/* STATUS ERROR */}
      {statusError && (
        <div className="error-box">
          {statusError}
        </div>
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
        <div className="error-box">
          {paymentError}
        </div>
      )}

      <input
        className="input"
        type="number"
        value={newPartialPayment}
        onChange={(e) =>
          setNewPartialPayment(e.target.value)
        }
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