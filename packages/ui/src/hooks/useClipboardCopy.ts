import * as React from "react";

export type ClipboardCopyState = "idle" | "copied" | "failed";

/**
 * Copies text to the clipboard and exposes a state that flips to
 * "copied"/"failed" and reverts to "idle" after `resetMs` — the confirmation
 * flash behind copy-to-clipboard buttons (a tracking link, a coupon code).
 */
export function useClipboardCopy(
  resetMs = 1800,
): [ClipboardCopyState, (text: string) => void] {
  const [state, setState] = React.useState<ClipboardCopyState>("idle");

  const copy = React.useCallback(
    (text: string) => {
      void navigator.clipboard
        .writeText(text)
        .then(() => setState("copied"))
        .catch(() => setState("failed"))
        .finally(() => {
          setTimeout(() => setState("idle"), resetMs);
        });
    },
    [resetMs],
  );

  return [state, copy];
}
