import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../../../firebase/firebase";
import type { User } from "firebase/auth";

export async function ensureFirstAdminUser(
  authUser: User,
  adminRoleId: string
) {
  const usersSnap = await getDocs(collection(db, "users"));

  if (!usersSnap.empty) return;

  console.log("⚠️ No users found — creating first admin user");

  const userRef = doc(db, "users", authUser.uid);

  await setDoc(userRef, {
    email: authUser.email,
    roleId: adminRoleId,
    status: "active",
    createdAt: serverTimestamp(),
  });

  console.log("✅ First admin user created:", authUser.uid);
}