import { useAuth } from "../modules/auth/AuthProvider";
import { useEffect, useState } from "react";
import { getRoles } from "../modules/roles/services/roleService";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

export function usePermissions() {
  const { user } = useAuth();

  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRole() {
      try {
        if (!user) {
          setRole(null);
          setLoading(false);
          return;
        }

        console.log("🔥 AUTH USER UID:", user.uid);

        // 1. GET USER PROFILE FROM FIRESTORE
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          console.warn("❌ No user document found in Firestore");
          setRole(null);
          setLoading(false);
          return;
        }

        const userData = userSnap.data();
        console.log("🔥 USER DOC DATA:", userData);

        const userRoleName = userData?.role?.toLowerCase();

        if (!userRoleName) {
          console.warn("❌ User has no role assigned");
          setRole(null);
          setLoading(false);
          return;
        }

        // 2. GET ALL ROLES
        const roles = await getRoles();
        console.log("🔥 ROLES FROM FIREBASE:", roles);

        // 3. MATCH ROLE
        const userRole = roles.find(
          (r) => r.name.toLowerCase() === userRoleName
        );

        console.log("🔥 MATCHED ROLE:", userRole);

        setRole(userRole || null);
        setLoading(false);
      } catch (err) {
        console.error("❌ usePermissions error:", err);
        setRole(null);
        setLoading(false);
      }
    }

    loadRole();
  }, [user]);

  function can(permission: string) {
    return role?.permissions.includes(permission) ?? false;
  }

  return { role, can, loading };
}