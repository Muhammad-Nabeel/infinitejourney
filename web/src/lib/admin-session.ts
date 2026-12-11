import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySession } from "./admin-auth";

/**
 * Call at the top of every admin server action. proxy.ts guards /admin pages, but a server
 * action can be posted to any URL, so each action checks the session itself.
 */
export async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await verifySession(token))) throw new Error("Not signed in");
}
