import type { PostSummary } from "@/lib/blog";
import { categoryLabel } from "@/lib/blog-categories";
import { formatDay } from "@/lib/dates";
import { href, type Locale } from "@/lib/i18n";
import { TripCard } from "../ij";

/** A blog post card: cover, topic, title, summary and date. `heading` is h2 on the blog hubs, h3 inside sections. */
export function PostCard({ post: p, locale, heading }: { post: PostSummary; locale: Locale; heading?: "h2" | "h3" }) {
  return (
    <TripCard
      heading={heading}
      href={href(locale, `/blog/${p.slug}`)}
      title={p.title}
      image={p.cover_image}
      alt={p.cover_alt || p.title}
      badge={categoryLabel(p.category)}
      text={p.excerpt || undefined}
      meta={p.published_on ? <time dateTime={p.published_on}>{formatDay(p.published_on)}</time> : undefined}
    />
  );
}
