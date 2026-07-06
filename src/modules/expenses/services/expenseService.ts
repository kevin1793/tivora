import { db } from "../../../firebase/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { logAction } from "../../logs/services/logService";

/* ================= TYPES ================= */

export type Expense = {
  id: string;
  title: string;
  amount: number;

  category:
  | "software"
  | "subscriptions"
  | "rent"
  | "food"
  | "utilities"
  | "transport"
  | "electronics"
  | "medical"
  | "travel"
  | "marketing"
  | "entertainment"
  | "insurance"
  | "gifts"
  | "other";

  date: string;
  notes?: string;

  recurring?: boolean;
  recurrence?: {
    frequency: "weekly" | "monthly" | "yearly";
    startDate: string;
    nextDate: string;
    endDate?: string;
  };
};

/* ================= COLLECTION ================= */

const COLLECTION = "expenses";

/* ================= READ ================= */

export async function getExpenses(): Promise<Expense[]> {
  const snap = await getDocs(collection(db, COLLECTION));

  return snap.docs.map((d) => {
    const data = d.data();

    return {
      id: d.id,
      title: data.title ?? "",
      amount: data.amount ?? 0,
      category: data.category ?? "other",
      status: data.status ?? "pending",
      date: data.date ?? "",
      notes: data.notes ?? "",

      recurring: data.recurring ?? false,
      recurrence: data.recurrence ?? null,

      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createExpense(payload: Omit<Expense, "id">) {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "expenses", action: "CREATE", recordId: ref.id });

  return {
    id: ref.id,
    ...payload,
  };
}

/* ================= UPDATE ================= */

export async function updateExpense(
  id: string,
  payload: Partial<Expense>
) {
  const ref = doc(db, COLLECTION, id);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "expenses", action: "UPDATE", recordId: id });
}

/* ================= DELETE ================= */

export async function deleteExpense(id: string) {
  const ref = doc(db, COLLECTION, id);
  await deleteDoc(ref);

  await logAction({ module: "expenses", action: "DELETE", recordId: id });
}