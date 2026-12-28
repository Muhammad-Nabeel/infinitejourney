import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { safeNext } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in | Infinite Journey admin" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : "");

  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-b from-navy-950 to-navy-800 px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mx-auto block w-fit">
          <Image src="/images/logo-white.png" alt="Infinite Journey" width={532} height={318} className="h-20 w-auto" priority />
        </Link>
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <h1 className="text-xl font-bold text-navy-900">Staff sign in</h1>
          <p className="mt-1 text-sm text-slate-600">Bookings and media for the Infinite Journey website.</p>
          <LoginForm next={next} />
        </div>
        <p className="mt-6 text-center text-sm text-white/70">
          <Link href="/" className="hover:text-white hover:underline">← Back to website</Link>
        </p>
      </div>
    </main>
  );
}
