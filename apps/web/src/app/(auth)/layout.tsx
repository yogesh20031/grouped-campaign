import type { ReactNode } from "react";

import { Card, CardContent } from "@veel-inc/monoceros";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <p className="text-primary text-center text-2xl font-semibold">Veel</p>
      <Card>
        <CardContent className="p-6">{children}</CardContent>
      </Card>
    </main>
  );
}
