/*
 * Checks the default titles and descriptions in src/lib/seo-copy.ts. Runs before every build (npm "prebuild").
 * A title over 60 characters fails the build. A description outside 120–160 characters is listed as a warning.
 * Admin → SEO applies the same rules to edits, as errors.
 */
import { fillSeo, seoLimits, seoPages } from "../src/lib/seo-copy.ts";

// Typical filled-in values (the real ones come from Contact Details).
const tokens = { year: new Date().getFullYear() + 1, phone: "03 111 147 247", address: "Plaza 8N, Sector N, DHA Phase 1 Commercial, Lahore" };

let failed = false;
for (const p of seoPages) {
  const title = fillSeo(p.title, tokens);
  const description = fillSeo(p.description, tokens);
  if (title.length > seoLimits.title) {
    failed = true;
    console.error(`SEO ✗ ${p.path}: title is ${title.length} characters (max ${seoLimits.title}): ${title}`);
  }
  if (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax) {
    console.warn(`SEO ! ${p.path}: description is ${description.length} characters (aim for ${seoLimits.descriptionMin}–${seoLimits.descriptionMax}).`);
  }
}
if (failed) process.exit(1);
console.log(`SEO copy checked: ${seoPages.length} pages.`);
