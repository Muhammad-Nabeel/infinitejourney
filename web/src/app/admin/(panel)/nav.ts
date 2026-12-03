import {
  Briefcase, CalendarCheck, Car, ChartColumn, FileText, Files, Globe, Handshake, Images, Inbox, Landmark, LayoutDashboard,
  Map, MapPin, MapPinned, MessagesSquare, Newspaper, Plane, Route, Search, Settings, ShieldCheck, Stamp, Star, Ticket,
  type LucideIcon,
} from "lucide-react";

/** Remembers the collapsed sidebar between visits. */
export const NAV_COOKIE = "ij_admin_nav";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** false: the section has no page yet; /admin/[section] shows a placeholder. */
  built: boolean;
  description?: string;
};

export const adminNav: { group: string; items: NavItem[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, built: true },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, built: false, description: "Booking requests from checkout (Cash on Delivery and Pay at Branch)." },
      { href: "/admin/leads", label: "Leads", icon: Inbox, built: true },
      { href: "/admin/tracking-report", label: "Tracking Report", icon: ChartColumn, built: true },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/umrah-packages", label: "Umrah Packages", icon: Landmark, built: false, description: "Umrah packages shown on /umrah-packages." },
      { href: "/admin/tour-packages", label: "Tour Packages", icon: Map, built: false, description: "Tour packages shown on /tours." },
      { href: "/admin/destinations", label: "Destinations", icon: MapPin, built: false, description: "Destinations used by tours and search." },
      { href: "/admin/activities", label: "Activities", icon: Ticket, built: false, description: "Activities and excursions." },
      { href: "/admin/visa", label: "Visa Settings", icon: Stamp, built: false, description: "Visa countries, requirements and fees shown on /visa." },
      { href: "/admin/visa-consultancy", label: "Visa Consultancy", icon: MessagesSquare, built: false, description: "Consultancy services shown on /consultancy." },
      { href: "/admin/insurance-countries", label: "Insurance Countries", icon: Globe, built: false, description: "Countries covered by travel insurance." },
      { href: "/admin/insurance-plans", label: "Insurance Plans", icon: ShieldCheck, built: false, description: "Travel insurance plans and prices." },
      { href: "/admin/transport-locations", label: "Transport Locations", icon: MapPinned, built: false, description: "Pick-up and drop-off locations." },
      { href: "/admin/transport-vehicles", label: "Vehicle Types", icon: Car, built: false, description: "Vehicles offered for transport." },
      { href: "/admin/transport-routes", label: "Transport Routes", icon: Route, built: false, description: "Transport routes and fares." },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/blog", label: "Blog", icon: Newspaper, built: false, description: "Blog posts shown on /blog." },
      { href: "/admin/reviews", label: "Reviews", icon: Star, built: false, description: "Customer reviews and testimonials." },
      { href: "/admin/flight-routes", label: "Flight Routes", icon: Plane, built: false, description: "Flight route pages under /flights." },
      { href: "/admin/airline-partners", label: "Airline Partners", icon: Handshake, built: false, description: "Airlines shown on /airlines." },
      { href: "/admin/site-pages", label: "Site Pages", icon: Files, built: false, description: "The website's pages and their status." },
      { href: "/admin/page-content", label: "Page Content", icon: FileText, built: false, description: "Editable text blocks on the website's pages." },
      { href: "/admin/careers", label: "Careers", icon: Briefcase, built: false, description: "Job openings." },
      { href: "/admin/media", label: "Media", icon: Images, built: true },
    ],
  },
  {
    group: "Configuration",
    items: [
      { href: "/admin/seo", label: "SEO", icon: Search, built: false, description: "Titles, descriptions and indexing per page." },
      { href: "/admin/settings", label: "Settings", icon: Settings, built: true },
    ],
  },
];

export const allNavItems = adminNav.flatMap((g) => g.items);
