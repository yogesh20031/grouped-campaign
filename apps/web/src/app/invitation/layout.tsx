import type { ReactNode } from "react";

export default function InvitationLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-6 p-6">
      <p className="text-primary text-center text-2xl font-semibold">Veel</p>
      {children}
    </main>
  );
}
