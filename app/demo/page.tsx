import { AuthButton } from "@/components/auth-button";
import { Wall, type Post } from "@/components/wall";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Suspense } from "react";

const features = [
  ["Auth", "Email sign-up and sign-in with cookie sessions"],
  ["Postgres + RLS", "Anyone reads, only the author can post or delete"],
  ["Realtime", "New posts appear in every open tab instantly"],
  ["Storage", "Attach an image, stored in a public bucket"],
];

async function WallLoader() {
  const supabase = await createClient();
  const [{ data: claims }, { data: posts }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  return <Wall initialPosts={(posts ?? []) as Post[]} userId={claims?.claims.sub ?? null} />;
}

export default function DemoPage() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
        <div className="w-full max-w-3xl flex justify-between items-center p-3 px-5 text-sm">
          <Link href="/" className="font-semibold">Supabase Hack</Link>
          <Suspense>
            <AuthButton />
          </Suspense>
        </div>
      </nav>
      <div className="w-full max-w-3xl flex flex-col gap-8 p-5">
        <div>
          <h1 className="text-3xl font-bold">Live Wall</h1>
          <p className="text-muted-foreground">Open this page in two tabs and post something.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {features.map(([title, desc]) => (
            <div key={title} className="rounded-lg border p-3">
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <WallLoader />
        </Suspense>
      </div>
    </main>
  );
}
