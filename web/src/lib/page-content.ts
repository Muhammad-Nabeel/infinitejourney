import type { Banner } from "./page-banners";
import type { GuideKey, PageGuide } from "./page-guide-blocks";
import type { FaqItem, FaqKey } from "./service-faqs";

/*
 * Admin → Page Content, laid out like EasyTrip's (travel-app/src/app/admin/page-content/page.tsx): one
 * editor per page with the top of the page (banner), its sections and its FAQs, saved together.
 * Types and the page list only (no "server-only"), so the editor in the browser shares them.
 * Stored in three site_settings rows: page_banners, page_guides and service_faqs.
 */

export const contentPages = [
  { key: "umrah", label: "Umrah packages", path: "/umrah-packages", sections: true, faqs: "umrah" },
  { key: "flights", label: "Flights", path: "/flights", sections: true, faqs: "flights" },
  { key: "hotels", label: "Hotels", path: "/hotels", sections: true, faqs: "hotels" },
  { key: "visa", label: "Visa", path: "/visa", sections: true, faqs: "visa" },
  { key: "tours", label: "Tours", path: "/tours", sections: true, faqs: "tours" },
  { key: "consultancy", label: "Visa consultancy", path: "/consultancy", sections: true, faqs: "consultancy" },
  { key: "insurance", label: "Travel insurance", path: "/travel-insurance", sections: true, faqs: "insurance" },
  { key: "deals", label: "Deals", path: "/deals", sections: true, faqs: null },
  { key: "blog", label: "Blog", path: "/blog", sections: false, faqs: null },
  { key: "home", label: "Home", path: "/", sections: false, faqs: "home" },
] as const satisfies readonly { key: string; label: string; path: string; sections: boolean; faqs: FaqKey | null }[];

export type ContentKey = (typeof contentPages)[number]["key"];

export type PageContent = {
  banner: Banner;
  /** null for pages without sections (Home). */
  guide: PageGuide | null;
  /** null for pages without their own FAQ list. */
  faqs: FaqItem[] | null;
};

export const isContentKey = (v: unknown): v is ContentKey => contentPages.some((p) => p.key === v);
export const contentPage = (key: ContentKey) => contentPages.find((p) => p.key === key)!;
export const guideKeyOf = (key: ContentKey) => (contentPage(key).sections ? (key as GuideKey) : null);

export const bannerLimits = { title: 90, sub: 300, alt: 150 } as const;
export const faqLimits = { q: 200, a: 1000, items: 60 } as const;
