"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_SECONDS, adminConfigured, createSession, safeNext } from "@/lib/admin-auth";
import { checkAdminLogin } from "@/lib/admin-users";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "Admin is disabled: connect Supabase (users table) or set ADMIN_USER and ADMIN_PASSWORD on the server." };
  const user = `${formData.get("username") ?? ""}`.trim();
  const pass = `${formData.get("password") ?? ""}`;

  if (!(await checkAdminLogin(user, pass))) {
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
