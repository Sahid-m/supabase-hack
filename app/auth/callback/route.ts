import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/demo";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/demo";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error.message)}`);
  }

  const error = searchParams.get("error_description") ?? "Missing auth code";
  return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error)}`);
}
