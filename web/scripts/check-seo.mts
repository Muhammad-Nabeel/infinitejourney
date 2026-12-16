/*
 * Checks the default titles and descriptions in src/lib/seo-copy.ts and of the blog topic pages
 * (src/lib/blog-categories.ts). Runs before every build (npm "prebuild").
 * A title over 60 characters fails the build. A description outside 120–160 characters is listed as a warning.
 * Admin → SEO applies the same rules to edits, as errors.
 */
import { fillSeo, seoLimits, seoPages } from "../src/lib/seo-copy.ts";
import { blogCategories, categoryPath } from "../src/lib/blog-categories.ts";

// Typical filled-in values (the real ones come from Contact Details).
const tokens = { year: new Date().getFullYear() + 1, phone: "03 111 147 247", address: "Plaza 8N, Sector N, DHA Phase 1 Commercial, Lahore" };

const pages = [
  ...seoPages.map((p) => ({ path: p.path, title: fillSeo(p.title, tokens), description: fillSeo(p.description, tokens) })),
  ...Object.entries(blogCategories).map(([key, c]) => ({ path: categoryPath(key), title: c.title, description: c.description })),
];

let failed = false;
for (const p of pages) {
  const { title, description } = p;
  if (title.length > seoLimits.title) {
    failed = true;
    console.error(`SEO ✗ ${p.path}: title is ${title.length} characters (max ${seoLimits.title}): ${title}`);
  }
  if (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax) {
    console.warn(`SEO ! ${p.path}: description is ${description.length} characters (aim for ${seoLimits.descriptionMin}–${seoLimits.descriptionMax}).`);
  }
}
if (failed) process.exit(1);
console.log(`SEO copy checked: ${pages.length} pages.`);
