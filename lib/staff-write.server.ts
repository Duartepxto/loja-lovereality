import "server-only";

import { getSession } from "./auth.server";
import { canManageStore } from "./auth-rules";

export async function requireStaffWrite() {
  const session = await getSession();
  return Boolean(session && canManageStore(session.user.role));
}
