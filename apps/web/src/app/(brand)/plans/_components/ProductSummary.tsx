import { FileCheck2, Globe, HandCoins, Megaphone, Send, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Highlight = { icon: LucideIcon; label: string; tileClassName: string };

const HIGHLIGHTS: Highlight[] = [
  {
    icon: Globe,
    label: "Payouts in 121 countries",
    tileClassName: "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-300",
  },
  {
    icon: Sparkles,
    label: "AI-powered workflows",
    tileClassName: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300",
  },
  {
    icon: Megaphone,
    label: "Meta Partnership Ads",
    tileClassName: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300",
  },
  {
    icon: FileCheck2,
    label: "Content licensing built in",
    tileClassName: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  {
    icon: HandCoins,
    label: "0% fee on creator payments",
    tileClassName: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-300",
  },
  {
    icon: Send,
    label: "Auto-publish to TikTok, Meta, YouTube",
    tileClassName: "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300",
  },
];

// The left "Product" column: what every paid plan includes.
export function ProductSummary() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">Creator Collaboration Campaigns</h2>
        <p className="text-muted-foreground text-sm">Find creators and run campaigns with them.</p>
      </div>
      <ul className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-1">
        {HIGHLIGHTS.map((highlight) => (
          <HighlightRow key={highlight.label} highlight={highlight} />
        ))}
      </ul>
    </div>
  );
}

function HighlightRow({
  highlight: { icon: Icon, label, tileClassName },
}: {
  highlight: Highlight;
}) {
  return (
    <li className="flex items-center gap-3 text-sm">
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tileClassName}`}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      {label}
    </li>
  );
}
