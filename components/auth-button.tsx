import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (!user) return <GoogleSignInButton size="sm" label="Sign in" />;

  const name: string = user.user_metadata?.full_name ?? user.email ?? "You";
  const avatar: string | undefined = user.user_metadata?.avatar_url;

  return (
    <div className="flex items-center gap-3">
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full" />
      ) : (
        <div className="size-8 rounded-full bg-muted grid place-items-center text-xs font-semibold">
          {name[0]?.toUpperCase()}
        </div>
      )}
      <span className="hidden sm:inline text-sm font-medium">{name}</span>
      <LogoutButton />
    </div>
  );
}
