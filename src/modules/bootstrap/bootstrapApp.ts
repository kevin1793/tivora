import {
  ensureDefaultRolesOnce,
  getAdminRole,
} from "../roles/services/roleService";

import { ensureFirstAdminUser } from "../users/services/userBootstrapService";
import type { User } from "firebase/auth";

export async function bootstrapApp(user: User) {
  try {
    console.log("🚀 Bootstrapping app for:", user.uid);

    // 1. Ensure roles exist
    await ensureDefaultRolesOnce();
    console.log("✅ Roles ensured");

    // 2. Get admin role document
    const adminRole = await getAdminRole();

    if (!adminRole) {
      throw new Error("❌ Admin role missing in Firestore");
    }

    console.log("🎯 Admin role loaded:", adminRole.id);

    // 3. Ensure user exists with correct roleId (ROLE DOC ID, not string)
    await ensureFirstAdminUser(user, adminRole.id);

    console.log("✅ User bootstrap complete");
  } catch (err) {
    console.error("❌ bootstrapApp failed:", err);
    throw err;
  }
}