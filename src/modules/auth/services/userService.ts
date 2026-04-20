import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  query,
  where,
  limit,
} from "firebase/firestore";
import { db } from "../../../firebase/firebase";

async function getAdminRoleId() {
  const rolesRef = collection(db, "roles");

  const q = query(
    rolesRef,
    where("name", "==", "admin"),
    limit(1)
  );

  const snap = await getDocs(q);

  if (snap.empty) {
    throw new Error("Admin role not found in roles collection");
  }

  const adminRoleDoc = snap.docs[0];
  return adminRoleDoc.id; // or adminRoleDoc.data().recID if that's what you use
}

export async function ensureUserProfile(user: any) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) return snapshot.data();

  const usersSnap = await getDocs(collection(db, "users"));
  const isFirstUser = usersSnap.empty;

  let roleId: string;

  if (isFirstUser) {
    roleId = await getAdminRoleId();
  } else {
    // fallback: get normal user role
    const rolesSnap = await getDocs(
      query(collection(db, "roles"), where("name", "==", "user"), limit(1))
    );

    if (rolesSnap.empty) {
      throw new Error("User role not found");
    }

    roleId = rolesSnap.docs[0].id;
  }

  const newUser = {
    email: user.email,
    roleId, // 🔥 now from roles collection
    createdAt: new Date().toISOString(),
  };

  await setDoc(userRef, newUser);

  return newUser;
}