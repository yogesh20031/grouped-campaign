import * as React from "react";

import { Hint } from "../Hint";

/** The ⓘ affordance beside a label that needs a definition. */
function InfoTip({ label }: { label: React.ReactNode }) {
  return (
    <Hint label={label}>
      <button
        type="button"
        // Radix points aria-describedby at the tooltip, so the button only
        // needs a name. Repeating `label` here would read it out twice.
        aria-label="More information"
        className="text-muted-foreground/60 hover:text-foreground focus-visible:ring-ring/50 shrink-0 rounded-full transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="size-3.5"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      </button>
    </Hint>
  );
}

export { InfoTip };
