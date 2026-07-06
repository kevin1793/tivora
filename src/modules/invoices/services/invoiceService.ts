import { db } from "../../../firebase/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { logAction } from "../../logs/services/logService";

/* ================= TYPES ================= */

export type Invoice = {
  id: string;

  invoiceNumber: string;
  customer: string;
  amount: number;

  status: "draft" | "sent" | "pending" | "paid" | "overdue";

  date: string;
  dueDate: string;

  notes?: string;

  createdAt?: any;
  updatedAt?: any;
};

/* ================= COLLECTION ================= */

const INVOICES_COLLECTION = "invoices";

/* ================= READ ================= */

export async function getInvoices(): Promise<Invoice[]> {
  const snapshot = await getDocs(collection(db, INVOICES_COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,
      invoiceNumber: data.invoiceNumber ?? "",
      dueDate: data.dueDate ?? "",
      customer: data.customer ?? "",
      amount: data.amount ?? 0,
      status: data.status ?? "pending",
      date: data.date ?? "",
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createInvoice(payload: {
  invoiceNumber: string;
  customer: string;
  amount: number;
  date: string;
  dueDate: string;
  notes?: string;
  status?: Invoice["status"];
}) {
  const status = payload.status ?? "draft";

  const docRef = await addDoc(collection(db, INVOICES_COLLECTION), {
    ...payload,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({
    module: "invoices",
    action: "CREATE",
    recordId: docRef.id,
  });

  return {
    id: docRef.id,
    ...payload,
    status,
  };
}

/* ================= UPDATE STATUS ================= */

export async function updateInvoiceStatus(
  id: string,
  status: Invoice["status"]
) {
  const ref = doc(db, INVOICES_COLLECTION, id);

  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "invoices", action: "UPDATE", recordId: id });
}

/* ================= DELETE ================= */

export async function deleteInvoice(id: string) {
  const ref = doc(db, INVOICES_COLLECTION, id);
  await deleteDoc(ref);

  await logAction({ module: "invoices", action: "DELETE", recordId: id });
}

export async function updateInvoice(
  id: string,
  updates: Partial<Invoice>
) {
  const ref = doc(db, INVOICES_COLLECTION, id);

  await updateDoc(ref, {
    ...updates,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "invoices", action: "UPDATE", recordId: id });
}