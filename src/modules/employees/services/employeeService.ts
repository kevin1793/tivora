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

export type Employee = {
  id: string;

  name: string;
  email?: string;

  role: "nurse" | "admin" | "assistant" | "other";
  status: "active" | "inactive";

  rateType: "per_visit" | "hourly";
  rate: number;

  userId?: string;

  createdAt?: any;
  updatedAt?: any;
};

export type CreateEmployeePayload = {
  name: string;
  email?: string;

  role: Employee["role"];
  rateType: Employee["rateType"];
  rate: number;

  status?: Employee["status"];
  userId?: string;
};

/* ================= COLLECTION ================= */

const EMPLOYEES_COLLECTION = "employees";

/* ================= READ ================= */

export async function getEmployees(): Promise<Employee[]> {
  const snapshot = await getDocs(collection(db, EMPLOYEES_COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,

      name: data.name ?? "",
      email: data.email ?? "",

      role: data.role ?? "nurse",
      status: data.status ?? "active",

      rateType: data.rateType ?? "per_visit",
      rate: data.rate ?? 0,

      userId: data.userId ?? null,

      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createEmployee(payload: CreateEmployeePayload) {
  const docRef = await addDoc(collection(db, EMPLOYEES_COLLECTION), {
    name: payload.name,
    email: payload.email ?? "",

    role: payload.role,
    rateType: payload.rateType,
    rate: payload.rate,

    status: payload.status ?? "active",
    userId: payload.userId ?? null,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAction({
    module: "employees",
    action: "CREATE",
    recordId: docRef.id,
  });

  return {
    id: docRef.id,
    ...payload,
  };
}

/* ================= UPDATE ================= */

export async function updateEmployee(
  employeeId: string,
  payload: Partial<CreateEmployeePayload>
) {
  const ref = doc(db, EMPLOYEES_COLLECTION, employeeId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({
    module: "employees",
    action: "UPDATE",
    recordId: employeeId,
  });
}

/* ================= DELETE ================= */

export async function deleteEmployee(employeeId: string) {
  const ref = doc(db, EMPLOYEES_COLLECTION, employeeId);
  await deleteDoc(ref);

  await logAction({
    module: "employees",
    action: "DELETE",
    recordId: employeeId,
  });
}