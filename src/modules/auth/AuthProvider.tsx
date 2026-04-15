import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../../firebase/firebase";
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { ensureDefaultRolesOnce } from "../roles/services/roleService";

type AuthContextType = {
  user: User | null;
  loading: boolean;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: any) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
          console.log("🔥 AUTH USER:", u);

      setUser(u);
      setLoading(false);

      // 🔥 AUTO-SEED ROLES (only when logged in)
      if (u) {
        try {
          await ensureDefaultRolesOnce();
        } catch (err) {
          console.error("Failed to initialize roles:", err);
        }
      }
    });

    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}