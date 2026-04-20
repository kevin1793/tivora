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

/* ================= TYPES ================= */

export type Visit = {
  id: string;

  patientId: string;
  employeeId: string;

  start: string; // ISO string
  end: string;   // ISO string

  status: "scheduled" | "completed" | "cancelled";

  notes?: string;

  createdAt?: any;
  updatedAt?: any;
};

export type CreateVisitPayload = {
  patientId: string;
  employeeId: string;

  start: string;
  end: string;

  status?: Visit["status"];

  notes?: string;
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

      patientId: data.patientId ?? "",
      employeeId: data.employeeId ?? "",

      start: data.start ?? "",
      end: data.end ?? "",

      status: data.status ?? "scheduled",

      notes: data.notes ?? "",

      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createVisit(payload: CreateVisitPayload) {
  const docRef = await addDoc(collection(db, VISITS_COLLECTION), {
    patientId: payload.patientId,
    employeeId: payload.employeeId,

    start: payload.start,
    end: payload.end,

    status: payload.status ?? "scheduled",

    notes: payload.notes ?? "",

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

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
}

/* ================= DELETE ================= */

export async function deleteVisit(visitId: string) {
  const ref = doc(db, VISITS_COLLECTION, visitId);
  await deleteDoc(ref);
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
}