"use server";

import { revalidatePath } from "next/cache";
import { leadStatuses, setLeadStatus, type LeadStatus } from "@/lib/leads";
import { requireAdmin } from "@/lib/admin-session";

// proxy.ts guards /admin pages; each action also checks the session (actions can be posted to any URL).
export async function updateStatus(formData: FormData) {
  await requireAdmin();
  const id = `${formData.get("id") ?? ""}`;
  const status = `${formData.get("status") ?? ""}` as LeadStatus;
  if (!id || !leadStatuses.includes(status)) return;
  await setLeadStatus(id, status);
  revalidatePath("/admin/bookings");
}
