import "server-only";
import sanitizeHtml from "sanitize-html";
import { site } from "./site";
import { textToBlocks } from "./plain-text";

/*
 * Blog post text. Staff paste HTML (from Google Docs, WordPress…) or write the plain format used for the
 * policies ("## heading", "- item", blank line = new paragraph). HTML is cleaned with an allow-list when it is
 * saved and again when it is shown, as on EasyTrip (travel-app/src/lib/sanitize-blog-html.ts): scripts, event
 * handlers, iframes, styles and javascript: links never reach a visitor, even if an admin account is misused.
 */

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4",
    "strong", "b", "em", "i", "u", "s", "mark", "small", "sub", "sup", "span",
    "ul", "ol", "li", "blockquote", "pre", "code",
    "a", "img", "figure", "figcaption",
    "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    // loading and decoding are set by the img transform below; allowed so they survive the filter.
    img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
    th: ["colspan", "rowspan", "scope"],
    td: ["colspan", "rowspan"],
    ol: ["start"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  // The page title is the only H1: an H1 typed into the text becomes an H2.
  transformTags: {
    h1: "h2",
    a: (tagName, attribs) =>
      // A link opening a new tab must not get a handle on this window.
      attribs.target === "_blank" ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } } : { tagName, attribs },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy", decoding: "async" } }),
  },
  // Toolbar buttons pressed with nothing selected leave empty tags behind; an empty heading still shows as a gap.
  // An image whose src was removed (http:, data:, javascript:) would be an empty box.
  exclusiveFilter: (frame) =>
    (["p", "h2", "h3", "h4", "strong", "b", "em", "i", "span", "li"].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren.length) ||
    (frame.tag === "img" && !frame.attribs.src),
};

/** True when the text is HTML rather than the plain format. */
export const isHtml = (content: string) => /<(p|h[1-6]|ul|ol|li|a|strong|em|b|i|br|img|table|blockquote|figure|div|span)\b[^>]*>/i.test(content);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** HTML as stored after a save: plain-format text is kept as written, HTML is cleaned. */
export function cleanForStorage(content: string): string {
  const text = content.replace(/\r\n/g, "\n").trim();
  return isHtml(text) ? sanitizeHtml(text, options).trim() : text;
}

/** True when the text has nothing a reader would see (empty, or only empty tags). */
export function isBlank(content: string): boolean {
  const html = toHtml(content);
  return !sanitizeHtml(html, { allowedTags: ["img"], allowedAttributes: { img: ["src"] } }).replace(/&nbsp;|\s/g, "");
}

function toHtml(content: string): string {
  if (isHtml(content)) return sanitizeHtml(content, options);
  return textToBlocks(content)
    .map((b) => ("h2" in b ? `<h2>${escape(b.h2)}</h2>` : "p" in b ? `<p>${escape(b.p)}</p>` : `<ul>${b.ul.map((x) => `<li>${escape(x)}</li>`).join("")}</ul>`))
    .join("\n");
}

/**
 * The post's text ready to render: cleaned again (content saved before cleaning existed, or edited straight in
 * the database, still cannot inject anything), and links to posts that are not published (drafts, archived or
 * deleted posts) or to visas, Umrah packages, tours, flight routes and airlines that are hidden turned into plain text so readers and Google never land on a 404.
 * Those links come back by themselves when the page does, because saving in admin refreshes every blog page.
 * `livePaths`: the posts, visas, Umrah pages, tours, flight and airline pages on the website, as "/blog/<slug>", "/visa/<slug>", "/umrah-packages/<slug>"…
 */
export function renderPostHtml(content: string, livePaths: Set<string>): string {
  const origin = site.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pageLink = new RegExp(`<a\\b[^>]*\\bhref="(?:${origin})?(?:/ur)?(/(?:blog|visa|umrah-packages|flights|airlines|tours(?:/pakistan)?)/[a-z0-9-]+)/?(?:#[^"]*)?"[^>]*>([\\s\\S]*?)</a>`, "gi");
  return toHtml(content).replace(pageLink, (link, path: string, text: string) => (livePaths.has(path) ? link : text));
}
