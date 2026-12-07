"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { isImageRef } from "@/lib/image-ref";
import { bannerPages, bannersTag, getBanners, saveBanners, type Banner, type BannerKey } from "@/lib/page-banners";

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();

function back(key: string, msg: { ok?: string; error?: string }): never {
  redirect(`/admin/page-content?${new URLSearchParams(msg)}#banner-${key}`);
}

export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as BannerKey;
  const page = bannerPages.find((p) => p.key === key);
  if (!page) back("", { error: "Unknown page." });
  const b: Banner = { title: str(fd, "title"), sub: str(fd, "sub"), image: str(fd, "image"), alt: str(fd, "alt") };

  const problem =
    (!b.title && "Enter a title. It is the page's main heading (H1).") ||
    (b.title.length > 90 && `Title is ${b.title.length} characters; keep it under 90 so it fits on two lines.`) ||
    (b.sub.length > 300 && `Subtitle is ${b.sub.length} characters; keep it under 300.`) ||
    (b.image && !isImageRef(b.image) && "Image must be a path like /images/visa.jpg or a full https:// link to an image.") ||
    (b.alt.length > 150 && "Alt text should be a short description, under 150 characters.");
  if (problem) back(key, { error: `${page.label}: ${problem}` });

  try {
    await saveBanners({ ...(await getBanners({ fresh: true })), [key]: b });
  } catch (e) {
    back(key, { error: (e as Error).message });
  }
  updateTag(bannersTag);
  revalidatePath("/", "layout");
  back(key, { ok: `${page.label} banner saved. The website shows it now.` });
}
