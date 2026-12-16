import type { LucideIcon } from "lucide-react";

/**
 * Icon in a ring + title + text: "why book", trust points, how it works, contact methods.
 * The title is a heading (h3 under a section's h2 by default) and the icon is decorative (rules 2, 18).
 */
export function IconFeature({
  icon: Icon,
  title,
  text,
  heading: H = "h3",
  children,
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
  heading?: "h3" | "h4";
  /** Extra content under the text, e.g. a phone link. */
  children?: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span className="icon-ring">
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <H dir="auto" className="font-semibold">{title}</H>
        {text ? <p dir="auto" className="muted mt-1 text-sm leading-relaxed">{text}</p> : null}
        {children}
      </div>
    </div>
  );
}
