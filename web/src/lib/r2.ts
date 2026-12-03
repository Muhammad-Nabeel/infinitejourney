import "server-only";
import { AwsClient } from "aws4fetch";

/*
 * Cloudflare R2 media storage (S3-compatible API), used by /admin/media.
 * Set in .env.local / Netlify:
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
 *   R2_PUBLIC_URL: the bucket's public address, e.g. https://media.infinitejourney.com.pk
 *                  (a custom domain on the bucket) or its r2.dev URL. No trailing slash.
 */
const accountId = process.env.R2_ACCOUNT_ID;
const bucket = process.env.R2_BUCKET;
const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");

export const r2Configured = Boolean(
  accountId && bucket && publicUrl && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY,
);

export type R2Object = { key: string; size: number; lastModified: string; url: string };

let client: AwsClient | null = null;
function r2() {
  if (!r2Configured) throw new Error("R2 is not configured: set the R2_* environment variables.");
  client ??= new AwsClient({
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "auto",
  });
  return client;
}

const endpoint = () => `https://${accountId}.r2.cloudflarestorage.com/${bucket}`;
const encodeKey = (key: string) => key.split("/").map(encodeURIComponent).join("/");
export const publicUrlFor = (key: string) => `${publicUrl}/${encodeKey(key)}`;

async function check(res: Response, what: string) {
  if (!res.ok) throw new Error(`R2 ${what} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res;
}

const xmlDecode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1];

/** Every object in the bucket (optionally under a prefix), newest first. */
export async function listObjects(prefix = ""): Promise<R2Object[]> {
  const out: R2Object[] = [];
  let token: string | undefined;
  do {
    const url = new URL(endpoint());
    url.searchParams.set("list-type", "2");
    if (prefix) url.searchParams.set("prefix", prefix);
    if (token) url.searchParams.set("continuation-token", token);
    const xml = await (await check(await r2().fetch(url), "list")).text();
    for (const [, body] of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const key = xmlDecode(tag(body, "Key") ?? "");
      out.push({
        key,
        size: Number(tag(body, "Size") ?? 0),
        lastModified: tag(body, "LastModified") ?? "",
        url: publicUrlFor(key),
      });
    }
    token = tag(xml, "IsTruncated") === "true" ? xmlDecode(tag(xml, "NextContinuationToken") ?? "") : undefined;
  } while (token);
  return out.sort((a, b) => b.lastModified.localeCompare(a.lastModified));
}

export async function putObject(key: string, body: ArrayBuffer, contentType: string) {
  await check(
    await r2().fetch(`${endpoint()}/${encodeKey(key)}`, {
      method: "PUT",
      body,
      headers: {
        "content-type": contentType,
        // File names get a unique suffix on upload, so a URL never changes content: cache for a year.
        "cache-control": "public, max-age=31536000, immutable",
      },
    }),
    "upload",
  );
  return publicUrlFor(key);
}

export async function deleteObject(key: string) {
  await check(await r2().fetch(`${endpoint()}/${encodeKey(key)}`, { method: "DELETE" }), "delete");
}
