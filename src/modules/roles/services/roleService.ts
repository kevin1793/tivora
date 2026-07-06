import {
  addDoc,
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../../firebase/firebase";
import { logAction } from "../../logs/services/logService";

/* ================= TYPES ================= */

export type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

export type CreateRolePayload = {
  name: string;
  description: string;
  permissions: string[];
};

/* ================= PERMISSIONS CONFIG ================= */

const modules = ["users", "roles", "invoices", "inventory", "logs"];
const actions = ["read", "write", "manage"];

function getAllPermissions(): string[] {
  return modules.flatMap((module) =>
    actions.map((action) => `${module}.${action}`)
  );
}

/* ================= CREATE ================= */

export async function createRole(payload: CreateRolePayload) {
  const docRef = await addDoc(collection(db, "roles"), {
    name: payload.name,
    description: payload.description,
    permissions: payload.permissions,
    createdAt: serverTimestamp(),
  });

  await logAction({ module: "roles", action: "CREATE", recordId: docRef.id });

  return {
    id: docRef.id,
    ...payload,
  };
}

/* ================= READ ================= */

export async function getRoles(): Promise<Role[]> {
  const snapshot = await getDocs(collection(db, "roles"));

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as Omit<Role, "id">),
  }));
}

/* ================= UPDATE ================= */

export async function updateRole(
  roleId: string,
  payload: Partial<CreateRolePayload>
) {
  const ref = doc(db, "roles", roleId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  await logAction({ module: "roles", action: "UPDATE", recordId: roleId });
}

/* ================= DELETE ================= */

export async function deleteRole(roleId: string) {
  const ref = doc(db, "roles", roleId);
  await deleteDoc(ref);

  await logAction({ module: "roles", action: "DELETE", recordId: roleId });
}

/* ================= INIT DEFAULT ROLE ================= */

export async function ensureDefaultRoles() {
  const q = query(
    collection(db, "roles"),
    where("name", "==", "admin") // ✅ FIXED lowercase
  );

  const snapshot = await getDocs(q);

  if (!snapshot.empty) return;

  await createRole({
    name: "admin", // ✅ FIXED lowercase
    description: "Full system access",
    permissions: getAllPermissions(),
  });

  console.log("✅ Default Admin role created");
}

/* ================= INIT GUARD ================= */

let initialized = false;

export async function ensureDefaultRolesOnce() {
  if (initialized) return;
  initialized = true;

  await ensureDefaultRoles();
}

/* ================= GET ADMIN ROLE ================= */

export async function getAdminRole() {
  const q = query(
    collection(db, "roles"),
    where("name", "==", "admin")
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) return null;

  const docSnap = snapshot.docs[0];

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Role;
}