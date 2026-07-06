import { db } from "../../../firebase/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDoc
} from "firebase/firestore";
import { logAction } from "../../logs/services/logService";

/* ================= TYPES ================= */

export type User = {
  id: string;
  name: string;
  email: string;
  roleId: string;
  status: "active" | "invited" | "disabled";
  createdAt?: any;
};

export type CreateUserPayload = {
  name: string;
  email: string;
  roleId: string;
  status?: "active" | "invited" | "disabled";
};

/* ================= READ ================= */

export async function getUsers(): Promise<User[]> {
  const snapshot = await getDocs(collection(db, "users"));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,
      name: data.name ?? "",
      email: data.email ?? "",
      roleId: data.roleId ?? "",
      status: data.status ?? "invited",
      createdAt: data.createdAt,
    };
  });
}

/* ================= CREATE ================= */

export async function createUser(payload: CreateUserPayload) {
  const docRef = await addDoc(collection(db, "users"), {
    name: payload.name,
    email: payload.email,
    roleId: payload.roleId,
    status: payload.status ?? "invited",
    createdAt: serverTimestamp(),
  });

  await logAction({ module: "users", action: "CREATE", recordId: docRef.id });

  return {
    id: docRef.id,
    ...payload,
  };
}

/* ================= UPDATE ================= */

export async function updateUser(
  userId: string,
  payload: Partial<CreateUserPayload>
) {
  const ref = doc(db, "users", userId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "users", action: "UPDATE", recordId: userId });
}

/* ================= DELETE ================= */

export async function deleteUser(userId: string) {
  const ref = doc(db, "users", userId);
  await deleteDoc(ref);

  await logAction({ module: "users", action: "DELETE", recordId: userId });
}

export async function getUserProfile(userId: string): Promise<User | null> {
  const ref = doc(db, "users", userId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;

  const data = snap.data();

  return {
    id: snap.id,
    name: data.name ?? "",
    email: data.email ?? "",
    roleId: data.roleId ?? "",
    status: data.status ?? "invited",
    createdAt: data.createdAt,
  };
}