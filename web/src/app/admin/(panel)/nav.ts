import {
  Briefcase, CalendarCheck, Car, ChartColumn, FileText, Files, Globe, Handshake, Images, Landmark, LayoutDashboard,
  Map, MapPin, MapPinned, MessagesSquare, Newspaper, Plane, Route, Search, Settings, ShieldCheck, Stamp, Star, Ticket,
  type LucideIcon,
} from "lucide-react";

/** Remembers the collapsed sidebar between visits. */
export const NAV_COOKIE = "ij_admin_nav";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const adminNav: { group: string; items: NavItem[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { href: "/admin/tracking-report", label: "Tracking Report", icon: ChartColumn },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/umrah-packages", label: "Umrah Packages", icon: Landmark },
      { href: "/admin/tour-packages", label: "Tour Packages", icon: Map },
      { href: "/admin/destinations", label: "Destinations", icon: MapPin },
      { href: "/admin/activities", label: "Activities", icon: Ticket },
      { href: "/admin/visa", label: "Visa Settings", icon: Stamp },
      { href: "/admin/visa-consultancy", label: "Visa Consultancy", icon: MessagesSquare },
      { href: "/admin/insurance-countries", label: "Insurance Countries", icon: Globe },
      { href: "/admin/insurance-plans", label: "Insurance Plans", icon: ShieldCheck },
      { href: "/admin/transport-locations", label: "Transport Locations", icon: MapPinned },
      { href: "/admin/transport-vehicles", label: "Vehicle Types", icon: Car },
      { href: "/admin/transport-routes", label: "Transport Routes", icon: Route },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/blog", label: "Blog", icon: Newspaper },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/flight-routes", label: "Flight Routes", icon: Plane },
      { href: "/admin/airline-partners", label: "Airline Partners", icon: Handshake },
      { href: "/admin/site-pages", label: "Site Pages", icon: Files },
      { href: "/admin/page-content", label: "Page Content", icon: FileText },
      { href: "/admin/careers", label: "Careers", icon: Briefcase },
      { href: "/admin/media", label: "Media", icon: Images },
    ],
  },
  {
    group: "Configuration",
    items: [
      { href: "/admin/seo", label: "SEO", icon: Search },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];
