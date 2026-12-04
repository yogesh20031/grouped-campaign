import Link from "next/link";
import type { ReactNode } from "react";

import { Badge, Button } from "@veel-inc/monoceros";

import { logoutAction } from "@/app/(auth)/actions";

type NavLink = { href: string; label: string };

type AppShellProps = {
  name: string;
  detail: string;
  links: NavLink[];
  children: ReactNode;
};

export function AppShell({ name, detail, links, children }: AppShellProps) {
  return (
    <div className="min-h-dvh">
      <header className="bg-card border-border sticky top-0 z-10 border-b">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="text-primary text-xl font-semibold">
            Veel
          </Link>
          <nav className="flex flex-1 items-center gap-1" aria-label="Main">
            {links.map((link) => (
              <Button key={link.href} asChild variant="ghost" size="sm" dataTestId={`nav-${link.label}`}>
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </nav>
          <div className="hidden text-right sm:block">
            <p className="text-sm leading-tight font-medium">{name}</p>
            <Badge variant="secondary">{detail}</Badge>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm" dataTestId="logout-button">
              Log out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
