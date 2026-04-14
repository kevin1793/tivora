import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { auth } from "../../firebase/firebase";
import { ensureUserProfile } from "./services/userService";
import { createAuthLog } from "../logs/services/logService";

/* ================= REGISTER ================= */
export const register = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

/* ================= LOGIN ================= */
export async function login(email: string, password: string) {
  const result = await signInWithEmailAndPassword(auth, email, password);

  const user = result.user;

  // ensure user exists in DB
  await ensureUserProfile(user);

  // audit log
  await createAuthLog({
    uid: user.uid,
    email: user.email!,
    action: "login",
    details: "User logged in",
  });

  return result;
}

/* ================= LOGOUT ================= */
export const logout = async (user: any) => {
  if (user) {
    await createAuthLog({
      uid: user.uid,
      email: user.email,
      action: "logout",
      details: "User logged out",
    });
  }

  return signOut(auth);
};