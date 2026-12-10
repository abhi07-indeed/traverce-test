import { auth, signIn } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { redirect } from "next/navigation";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  if (session?.user) redirect("/");

  const redirectTo = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0] ?? "/"
    : params.callbackUrl ?? "/";

  return (
    <div className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="font-head text-2xl">
            Sign in to Traverce
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <ProviderButton provider="google" redirectTo={redirectTo}>
            Continue with Google
          </ProviderButton>
          <ProviderButton provider="github" redirectTo={redirectTo}>
            Continue with GitHub
          </ProviderButton>
        </CardContent>
      </Card>
    </div>
  );
}

function ProviderButton({
  provider,
  redirectTo,
  children,
}: {
  provider: "google" | "github";
  redirectTo: string;
  children: React.ReactNode;
}) {
  return (
    <form
      action={async () => {
        "use server";
        await signIn(provider, { redirectTo });
      }}
    >
      <Button type="submit" size="lg" className="w-full">
        {children}
      </Button>
    </form>
  );
}
