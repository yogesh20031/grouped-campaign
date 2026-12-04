/**
 * Semantic tones for status pills and callouts, mapped onto monoceros `Badge`
 * variants and onto text colours for use as prose (a stat card's delta line,
 * a copy button's confirmation state).
 */
export type Tone = "primary" | "success" | "warning" | "destructive" | "muted";

/**
 * Tones onto monoceros Badge variants, the soft treatment throughout. A
 * column of these stacked vertically turns saturated fills on
 * `warning`/`destructive` into a traffic light — the `*Soft` variants exist
 * in monoceros for exactly this.
 */
export const TONE_BADGE: Record<
  Tone,
  "primarySoft" | "available" | "warningSoft" | "destructiveSoft" | "inactive"
> = {
  primary: "primarySoft",
  success: "available",
  warning: "warningSoft",
  destructive: "destructiveSoft",
  muted: "inactive",
};

/**
 * Text colours, per theme. `--success`/`--warning`/`--destructive` are
 * *surface* colours meant to sit behind `-foreground` text; used as text on a
 * light card they fail WCAG AA. The 700 step clears 4.5:1 on light; the 300
 * step clears it on dark.
 */
export const toneText: Record<Tone, string> = {
  primary: "text-primary dark:text-[#A79BFF]",
  success: "text-success-700 dark:text-success-300",
  warning: "text-warning-700 dark:text-warning-300",
  destructive: "text-destructive-700 dark:text-destructive-300",
  muted: "text-muted-foreground",
};
