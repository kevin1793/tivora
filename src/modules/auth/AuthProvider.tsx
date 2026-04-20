import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../../firebase/firebase";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";

import { bootstrapApp } from "../bootstrap/bootstrapApp";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  bootstrapped: boolean;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: any) {
  const [user, setUser] = useState<User | null>(null);

  // 🔥 IMPORTANT: split auth loading vs app readiness
  const [authLoading, setAuthLoading] = useState(true);
  const [bootstrapped, setBootstrapped] = useState(false);

  const bootRef = useRef(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      console.log("🔥 AUTH USER:", u);

      setUser(u);
      setAuthLoading(false);

      // Only bootstrap once per session
      if (u && !bootRef.current) {
        bootRef.current = true;

        try {
          console.log("🚀 Bootstrapping app...");
          await bootstrapApp(u);
          console.log("✅ Bootstrap complete");
        } catch (err) {
          console.error("❌ Bootstrap failed:", err);
        } finally {
          setBootstrapped(true);
        }
      }

      // If logged out, still mark ready
      if (!u) {
        setBootstrapped(true);
      }
    });

    return () => unsub();
  }, []);

  const loading = authLoading || !bootstrapped;

  return (
    <AuthContext.Provider value={{ user, loading, bootstrapped }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}