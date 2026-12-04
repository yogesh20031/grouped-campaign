import Link from "next/link";
import { redirect } from "next/navigation";

import { Button, Card, CardContent } from "@veel-inc/monoceros";

import { getSessionUser, homePathFor } from "@/lib/session";

export default async function HomePage() {
  const user = await getSessionUser();
  if (user) redirect(homePathFor(user));

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 p-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Veel campaigns</h1>
        <p className="text-muted-foreground">
          Create a UGC campaign. Make it a grouped campaign to share the creators and the cost with
          other brands.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col gap-3 p-6 sm:flex-row">
          <Button asChild className="flex-1" dataTestId="home-sign-up-button">
            <Link href="/sign-up">Sign up</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1" dataTestId="home-login-button">
            <Link href="/login">Log in</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
