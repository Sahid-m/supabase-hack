import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Zap } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 w-full border-b border-foreground/10 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Zap className="size-5 text-emerald-500" />
            Supabase Hack
          </Link>
          <Link href="/demo" className="text-sm text-muted-foreground hover:text-foreground">
            Live Wall
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <Suspense fallback={<div className="h-8 w-20" />}>
            <AuthButton />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
