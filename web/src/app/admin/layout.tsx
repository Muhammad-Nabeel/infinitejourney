import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = { title: "Leads | Infinite Journey admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 font-sans">{children}</body>
    </html>
  );
}
