import Link from "next/link";
import type { PostSummary } from "@/lib/blog";
import { categoryLabel } from "@/lib/blog-categories";
import { formatDay } from "@/lib/dates";
import { href, type Locale } from "@/lib/i18n";
import { isRemoteImage } from "@/lib/image-ref";
import { Photo } from "../ui";

/** A blog post card: cover, topic, title, summary and date. `heading` is h2 on the blog hubs, h3 inside sections. */
export function PostCard({ post, locale, heading: H = "h3", sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" }: { post: PostSummary; locale: Locale; heading?: "h2" | "h3"; sizes?: string }) {
  return (
    <Link href={href(locale, `/blog/${post.slug}`)} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <Photo src={post.cover_image} alt={post.cover_alt || post.title} className="aspect-[16/9] w-full" sizes={sizes} unoptimized={isRemoteImage(post.cover_image)} />
        <span className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy-900 shadow-sm">{categoryLabel(post.category)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-lg font-semibold leading-snug group-hover:text-brand-dark">{post.title}</H>
        {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p> : null}
        {post.published_on ? (
          <time dateTime={post.published_on} className="mt-auto pt-4 text-xs text-slate-500">
            {formatDay(post.published_on)}
          </time>
        ) : null}
      </div>
    </Link>
  );
}
