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

export type Visit = {
  id: string;

  employeeId: string;

  start: string;
  end: string;

  status: "scheduled" | "completed" | "cancelled";

  notes?: string;

  billingType: "hourly" | "flat";
  nurseHourlyRateAtTime: number;
  flatRate?: number | null;

  createdAt?: any;
  updatedAt?: any;
};

export type CreateVisitPayload = {
  employeeId: string;

  start: string;
  end: string;

  notes?: string;

  billingType: "hourly" | "flat";
  nurseHourlyRateAtTime: number;
  flatRate?: number;
};

/* ================= COLLECTION ================= */

const VISITS_COLLECTION = "visits";

/* ================= READ ================= */

export async function getVisits(): Promise<Visit[]> {
  const snapshot = await getDocs(collection(db, VISITS_COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,

      employeeId: data.employeeId ?? "",

      start: data.start ?? "",
      end: data.end ?? "",

      status: data.status ?? "scheduled",

      notes: data.notes ?? "",

      billingType: data.billingType ?? "hourly",
      nurseHourlyRateAtTime: data.nurseHourlyRateAtTime ?? 0,
      flatRate: data.flatRate ?? null,

      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createVisit(payload: CreateVisitPayload) {
  const docRef = await addDoc(collection(db, VISITS_COLLECTION), {
    employeeId: payload.employeeId,

    start: payload.start,
    end: payload.end,

    status: "scheduled",

    notes: payload.notes ?? "",

    billingType: payload.billingType,
    nurseHourlyRateAtTime: payload.nurseHourlyRateAtTime,
    flatRate: payload.flatRate ?? null,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "visits", action: "CREATE", recordId: docRef.id });

  return {
    id: docRef.id,
    ...payload,
  };
}

/* ================= UPDATE ================= */

export async function updateVisit(
  visitId: string,
  payload: Partial<CreateVisitPayload>
) {
  const ref = doc(db, VISITS_COLLECTION, visitId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "visits", action: "UPDATE", recordId: visitId });
}

/* ================= DELETE ================= */

export async function deleteVisit(visitId: string) {
  const ref = doc(db, VISITS_COLLECTION, visitId);
  await deleteDoc(ref);

  await logAction({ module: "visits", action: "DELETE", recordId: visitId });
}

export async function updateVisitStatus(
  visitId: string,
  status: "scheduled" | "completed" | "cancelled"
) {
  const ref = doc(db, VISITS_COLLECTION, visitId);

  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "visits", action: "UPDATE", recordId: visitId });
}