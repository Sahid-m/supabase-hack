import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap } from "lucide-react";
import { Suspense } from "react";

type Params = Promise<{ next?: string }>;

async function SignIn({ searchParams }: { searchParams: Params }) {
  const { next } = await searchParams;
  return <GoogleSignInButton next={next ?? "/demo"} size="lg" />;
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <Card className="w-full max-w-sm text-center">
        <CardHeader className="items-center">
          <Zap className="size-8 text-emerald-500" />
          <CardTitle className="text-2xl">Welcome</CardTitle>
          <CardDescription>Sign in to join the Live Wall</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <Suspense fallback={<GoogleSignInButton size="lg" />}>
            <SignIn searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
