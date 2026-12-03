import { cookies } from "next/headers";
import { NAV_COOKIE } from "./nav";
import { SideNav } from "./SideNav";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const collapsed = (await cookies()).get(NAV_COOKIE)?.value === "collapsed";
  return (
    <div className="md:flex md:min-h-dvh">
      <SideNav initialCollapsed={collapsed} />
      {/* Right: detail section */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
