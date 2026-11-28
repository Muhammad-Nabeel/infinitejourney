"use server";

import { revalidatePath } from "next/cache";
import { leadStatuses, setLeadStatus, type LeadStatus } from "@/lib/leads";

// /admin is protected by Basic auth in proxy.ts; server actions post to the same path.
export async function updateStatus(formData: FormData) {
  const id = `${formData.get("id") ?? ""}`;
  const status = `${formData.get("status") ?? ""}` as LeadStatus;
  if (!id || !leadStatuses.includes(status)) return;
  await setLeadStatus(id, status);
  revalidatePath("/admin/leads");
}
