import "server-only";
import { getBanners } from "./page-banners";
import { getPageGuides } from "./page-guides";
import { getFaqLists } from "./service-faqs";
import { contentPages, guideKeyOf, type ContentKey, type PageContent } from "./page-content";

/** Everything Admin → Page Content edits, per page, as stored now (defaults where nothing is saved). */
export async function getPageContents({ fresh = false } = {}): Promise<Record<ContentKey, PageContent>> {
  const [banners, guides, faqs] = await Promise.all([getBanners({ fresh }), getPageGuides({ fresh }), getFaqLists({ fresh })]);
  return Object.fromEntries(
    contentPages.map((p) => {
      const g = guideKeyOf(p.key);
      return [p.key, { banner: banners[p.key], guide: g ? guides[g] : null, faqs: p.faqs ? faqs[p.faqs] : null }];
    }),
  ) as Record<ContentKey, PageContent>;
}
