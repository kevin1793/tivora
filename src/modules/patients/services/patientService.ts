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

export type Patient = {
  id: string;

  name: string;

  phone?: string;
  email?: string;

  address?: string;

  status: "active" | "inactive";

  notes?: string;

  createdAt?: any;
  updatedAt?: any;
};

export type CreatePatientPayload = {
  name: string;

  phone?: string;
  email?: string;

  address?: string;

  notes?: string;

  status?: Patient["status"];
};

/* ================= COLLECTION ================= */

const COLLECTION = "patients";

/* ================= READ ================= */

export async function getPatients(): Promise<Patient[]> {
  const snapshot = await getDocs(collection(db, COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,

      name: data.name ?? "",

      phone: data.phone ?? "",
      email: data.email ?? "",

      address: data.address ?? "",

      status: data.status ?? "active",

      notes: data.notes ?? "",

      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createPatient(payload: CreatePatientPayload) {
  const docRef = await addDoc(collection(db, COLLECTION), {
    name: payload.name,

    phone: payload.phone ?? "",
    email: payload.email ?? "",

    address: payload.address ?? "",

    notes: payload.notes ?? "",

    status: payload.status ?? "active",

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({
    module: "patients",
    action: "CREATE",
    recordId: docRef.id,
  });

  return {
    id: docRef.id,
    ...payload,
  };
}

/* ================= UPDATE ================= */

export async function updatePatient(
  patientId: string,
  payload: Partial<CreatePatientPayload>
) {
  const ref = doc(db, COLLECTION, patientId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({
    module: "patients",
    action: "UPDATE",
    recordId: patientId,
  });
}

/* ================= DELETE ================= */

export async function deletePatient(patientId: string) {
  const ref = doc(db, COLLECTION, patientId);
  await deleteDoc(ref);

  await logAction({
    module: "patients",
    action: "DELETE",
    recordId: patientId,
  });
}