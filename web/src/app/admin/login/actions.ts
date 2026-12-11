"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_SECONDS, adminConfigured, createSession, safeNext } from "@/lib/admin-auth";
import { checkAdminLogin } from "@/lib/admin-users";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "Admin is disabled: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server." };
  const user = `${formData.get("username") ?? ""}`.trim();
  const pass = `${formData.get("password") ?? ""}`;

  let ok: boolean;
  try {
    ok = await checkAdminLogin(user, pass);
  } catch (e) {
    console.error("Admin sign-in: cannot read the users table.", e);
    return { error: "Sign-in is unavailable: the database cannot be reached. Please try again later." };
  }
  if (!ok) {
    // Slow down password guessing.
    await new Promise((r) => setTimeout(r, 1000));
    return { error: "Wrong username or password." };
  }

  (await cookies()).set(ADMIN_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  redirect(safeNext(`${formData.get("next") ?? ""}`));
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
