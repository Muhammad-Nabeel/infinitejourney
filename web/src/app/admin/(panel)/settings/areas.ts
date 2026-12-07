import { Briefcase, Bug, ChartLine, CircleDollarSign, Coins, CreditCard, Mail, Palette, Phone, Plane, ShieldCheck, Store, UserRound, type LucideIcon } from "lucide-react";

export const areas = [
  { id: "brand", label: "Brand", icon: Palette },
  { id: "analytics", label: "Site Analytics", icon: ChartLine },
  { id: "google-sign-in", label: "Google Sign-In", icon: UserRound },
  { id: "form-protection", label: "Form Protection", icon: ShieldCheck },
  { id: "error-tracking", label: "Error Tracking", icon: Bug },
  { id: "pricing", label: "Pricing", icon: CircleDollarSign },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "branches", label: "Branches", icon: Store },
  { id: "contact", label: "Contact Details", icon: Phone },
  { id: "business", label: "Business Details", icon: Briefcase },
  { id: "currency", label: "Currency", icon: Coins },
  { id: "sabre", label: "Flight Provider (Sabre)", icon: Plane },
  { id: "email", label: "Email (SMTP)", icon: Mail },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon }[];

export type AreaId = (typeof areas)[number]["id"];
export const isArea = (v: string): v is AreaId => areas.some((a) => a.id === v);
