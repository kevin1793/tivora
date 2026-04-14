import { doc, getDoc, setDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../../../firebase/firebase";

export async function ensureUserProfile(user: any) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  // 1. If user already exists → do nothing
  if (snapshot.exists()) return snapshot.data();

  // 2. Check if users collection is empty
  const usersSnap = await getDocs(collection(db, "users"));
  const isFirstUser = usersSnap.empty;

  const newUser = {
    email: user.email,
    role: isFirstUser ? "admin" : "user",
    createdAt: new Date().toISOString(),
  };

  await setDoc(userRef, newUser);

  return newUser;
}