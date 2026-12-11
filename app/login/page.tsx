import { Cake } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { IS_DEMO } from "@/lib/config";
import { HERO_PHOTOS } from "@/lib/demo-data";
import { SmartImage } from "@/components/SmartImage";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center gap-2.5 font-extrabold text-lg mb-10">
            <span className="grid place-items-center size-10 rounded-full bg-coral"><Cake className="size-5" strokeWidth={2.4} /></span>
            Team Birthday Album
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05]">Welcome back to the celebration</h1>
          <p className="text-ink-soft text-lg mt-3 mb-8">This space is private to our team. Sign in with the username and password you were given.</p>
          {IS_DEMO ? (
            <div className="card p-6 flex flex-col gap-3">
              <p className="text-ink-soft">Supabase isn&apos;t connected yet, so the site is running on sample data.</p>
              <Link href="/" className="btn-coral">Enter the demo</Link>
            </div>
          ) : (
            <LoginForm next={sp.next ?? "/"} initialError={sp.error} />
          )}
        </div>
      </div>
      <div className="hidden lg:grid grid-cols-2 gap-3 p-3 bg-peach">
        {HERO_PHOTOS.slice(0, 4).map((p, i) => (
          <div key={i} className="rounded-[28px] overflow-hidden"><SmartImage src={p.src} alt="Team celebration" className="h-full" eager /></div>
        ))}
      </div>
    </div>
  );
}
