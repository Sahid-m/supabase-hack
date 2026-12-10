import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { Database, HardDrive, Radio, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

const features = [
  { icon: ShieldCheck, title: "Google Auth", desc: "One-click sign-in with Supabase Auth and secure cookie sessions." },
  { icon: Database, title: "Postgres + RLS", desc: "Row Level Security means users can only change their own data." },
  { icon: Radio, title: "Realtime", desc: "Database changes stream to every connected browser instantly." },
  { icon: HardDrive, title: "Storage", desc: "Image uploads go to a Supabase bucket with per-user folders." },
];

async function HeroCta() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? (
    <Button asChild size="lg">
      <Link href="/demo">Open the Live Wall</Link>
    </Button>
  ) : (
    <>
      <GoogleSignInButton size="lg" />
      <Button asChild size="lg" variant="ghost">
        <Link href="/demo">Just look around</Link>
      </Button>
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <SiteHeader />
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-emerald-500/15 via-transparent to-transparent" />
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 py-24 text-center">
          <span className="rounded-full border px-3 py-1 text-xs text-muted-foreground">
            Built with Supabase + Next.js on Vercel
          </span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            A realtime wall, <span className="text-emerald-500">live in seconds</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Sign in with Google, post a message or a photo, and watch it appear for everyone at once.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Suspense fallback={<div className="h-10" />}>
              <HeroCta />
            </Suspense>
          </div>
        </div>
      </section>
      <section className="mx-auto grid w-full max-w-5xl gap-4 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border bg-card p-5 transition-colors hover:border-emerald-500/50">
            <Icon className="mb-3 size-6 text-emerald-500" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </section>
      <footer className="mt-auto border-t py-8 text-center text-xs text-muted-foreground">
        Powered by Supabase and Vercel
      </footer>
    </main>
  );
}
