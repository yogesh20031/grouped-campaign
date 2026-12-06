import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Veel campaigns",
  description: "Create UGC campaigns and share them with other brands.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Browser extensions (ColorZilla, zoom tools) add attributes to <html> and <body> before React loads.
    // This only ignores those two tags' own attributes; mismatches deeper in the page still warn.
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-dvh antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
