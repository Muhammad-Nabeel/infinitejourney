/** An admin-entered image is a site path (/images/…) or an https:// URL (later: Supabase Storage). */
export const isImageRef = (v: string) => /^\/[\w\-./]+\.(png|jpe?g|webp|svg|avif)$/i.test(v) || /^https:\/\/\S+$/.test(v);

/** Full URLs are shown as-is; /public paths go through Next image optimisation. */
export const isRemoteImage = (src: string) => /^https?:\/\//.test(src);
