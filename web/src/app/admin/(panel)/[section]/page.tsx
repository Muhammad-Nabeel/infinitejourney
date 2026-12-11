import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allNavItems } from "../nav";

/** Sections listed in the menu that have no page of their own yet. */
const find = (section: string) => allNavItems.find((i) => !i.built && i.href === `/admin/${section}`);

export async function generateMetadata({ params }: PageProps<"/admin/[section]">): Promise<Metadata> {
  const item = find((await params).section);
  return { title: `${item?.label ?? "Not found"} | Infinite Journey admin` };
}

export default async function SectionPlaceholder({ params }: PageProps<"/admin/[section]">) {
  const item = find((await params).section);
  if (!item) notFound();
  const Icon = item.icon;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">{item.label}</h1>
      {item.description ? <p className="mt-1 text-sm text-slate-600">{item.description}</p> : null}
      <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <Icon className="size-10 text-slate-300" aria-hidden />
        <p className="mt-4 font-semibold text-navy-900">This section isn&apos;t built yet</p>
        <p className="mt-1 max-w-md text-sm text-slate-600">
          Its content is still managed in the website&apos;s code. This page will hold the editor once it is built.
        </p>
      </div>
    </div>
  );
}
