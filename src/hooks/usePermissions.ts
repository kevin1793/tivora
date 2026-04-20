import { useAuth } from "../modules/auth/AuthProvider";
import { useEffect, useState } from "react";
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
      setLoading(true);

      if (!user) {
        setRole(null);
        setLoading(false); // ✅ FIX
        return;
      }

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        setRole(null);
        setLoading(false); // ✅ FIX
        return;
      }

      const userData = userSnap.data();

      if (!userData?.roleId) {
        setRole(null);
        setLoading(false); // ✅ FIX
        return;
      }

      const roleRef = doc(db, "roles", userData.roleId);
      const roleSnap = await getDoc(roleRef);

      if (!roleSnap.exists()) {
        setRole(null);
        setLoading(false); // ✅ FIX
        return;
      }

      const roleData = roleSnap.data();

      setRole({
        id: roleSnap.id,
        ...(roleData as any),
      });

      setLoading(false); // ✅ FIX (success path)
    } catch (err) {
      console.error(err);
      setRole(null);
      setLoading(false); // ✅ FIX
    }
  }

  loadRole();
}, [user]);

  function can(permission: string) {
    if (loading) return false;
    if (!role) return false;

    if (role.permissions.includes("*")) return true;

    if (role.permissions.includes("manage")) return true;

    const hierarchy = {
      read: 1,
      write: 2,
      manage: 3,
    };

    const [module, action] = permission.split(".");
    const requiredLevel = hierarchy[action] ?? 0;

    return role.permissions.some((p) => {
      const [pModule, pAction] = p.split(".");

      if (pModule !== module) return false;

      return (hierarchy[pAction] ?? 0) >= requiredLevel;
    });
  }

  return { role, can, loading };
}