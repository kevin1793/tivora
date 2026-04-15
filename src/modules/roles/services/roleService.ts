import { db } from "../../../firebase/firebase";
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
}

/* ================= DELETE ================= */

export async function deleteRole(roleId: string) {
  const ref = doc(db, "roles", roleId);
  await deleteDoc(ref);
}

/* ================= INIT DEFAULT ROLE ================= */

export async function ensureDefaultRoles() {
  // 🔍 Check if Admin role already exists
  const q = query(
    collection(db, "roles"),
    where("name", "==", "Admin")
  );

  const snapshot = await getDocs(q);

  // ✅ If Admin exists → do nothing
  if (!snapshot.empty) return;

  // 🚀 Otherwise create it
  await createRole({
    name: "Admin",
    description: "Full system access",
    permissions: getAllPermissions(),
  });

  console.log("✅ Default Admin role created");
}

/* ================= INIT GUARD (SAFE ONCE) ================= */

let initialized = false;

export async function ensureDefaultRolesOnce() {
  if (initialized) return;
  initialized = true;

  await ensureDefaultRoles();
}