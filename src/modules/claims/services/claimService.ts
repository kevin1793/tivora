import { db } from "../../../firebase/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { logAction } from "../../logs/services/logService";

/* ================= TYPES ================= */

export type Claim = {
  id: string;
  date: string;
  amount: number;
  paidAmount: number;

  state: "new" | "approved" | "partially_paid" | "paid" | "denied";

  createdAt?: any;
  updatedAt?: any;
};

/* ================= COLLECTION ================= */

const CLAIMS_COLLECTION = "claims";

/* ================= READ ================= */

export async function getClaims(): Promise<Claim[]> {
  const snapshot = await getDocs(collection(db, CLAIMS_COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      date: data.date ?? "",
      amount: data.amount ?? 0,
      paidAmount: data.paidAmount ?? 0,
      state: data.state ?? "new",
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createClaim(payload: {
  date: string;
  amount: number;
}) {
  const docRef = await addDoc(collection(db, CLAIMS_COLLECTION), {
    date: payload.date,
    amount: payload.amount,
    paidAmount: 0,
    state: "new",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "claims", action: "CREATE", recordId: docRef.id });

  return {
    id: docRef.id,
    ...payload,
    paidAmount: 0,
    state: "new",
  };
}

/* ================= STATUS UPDATE ================= */

export async function updateClaimStatus(
  id: string,
  status: Claim["state"],
  partialAmount?: number
) {
  const ref = doc(db, CLAIMS_COLLECTION, id);

  const snap = await getDoc(ref);
  const data = snap.data() as Claim;

  if (!data) throw new Error("Claim not found");

  let paidAmount = data.paidAmount || 0;

  let updates: any = {
    state: status,
    updatedAt: serverTimestamp(),
  };

  // ✅ Only handle payment when provided
if (typeof partialAmount === "number") {
  // 🔥 overwrite instead of add
  const newPaid = partialAmount;

  if (newPaid > data.amount) {
    throw new Error("Payment exceeds claim amount");
  }

  updates.paidAmount = newPaid;

  updates.payments = [
    ...(data.payments || []),
    {
      amount: partialAmount,
      date: new Date().toISOString(),
    },
  ];

  updates.state =
    newPaid >= data.amount ? "paid" : "partially_paid";
}

  await updateDoc(ref, updates);

  await logAction({ module: "claims", action: "UPDATE", recordId: id });

  return {
    ...data,
    ...updates,
  };
}

/* ================= PARTIAL PAYMENT ================= */


/* ================= DELETE ================= */

export async function deleteClaim(claimId: string) {
  const ref = doc(db, CLAIMS_COLLECTION, claimId);
  await deleteDoc(ref);

  await logAction({ module: "claims", action: "DELETE", recordId: claimId });
}