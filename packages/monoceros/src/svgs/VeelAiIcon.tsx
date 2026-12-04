import { type SVGProps } from "react";

interface VeelAiIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * The Veel AI agent mark.
 *
 * Veel's corporate badge geometry (circle, play button, rising diagonal) with a
 * four-pointed spark knocked out of the upper right to denote the AI agent.
 * Everything is a single even-odd path so the knockouts show the surface behind
 * the mark, which is how the corporate icon is built too.
 *
 * Fills with `currentColor`, so it themes from whatever text colour it inherits.
 */
export function VeelAiIcon({ size = 20, ...props }: VeelAiIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1080 1080"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* White backing so the knockouts read white instead of the surface
          behind them — the corporate icon.svg is built the same way. */}
      <circle cx="540.12" cy="539.63" r="508" fill="#ffffff" />
      {/* Badge, play-button ring, rising diagonal and AI spark — knockouts via even-odd. */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M540.12,26.5C256.56,26.5,27,256.34,27,539.63s229.84,513.12,513.13,513.12,513.13-229.84,513.13-513.12S823.41,26.5,540.12,26.5ZM203.69,535.32c0-77,62.34-139.34,139.06-139.34s139.06,62.35,139.06,139.34-62.34,139.34-139.06,139.34c-76.71.29-139.06-62.34-139.06-139.34ZM603.33,728.38c-44.53,73.84-139.34,99.41-214.9,57.46l264.61-439.29c44.53-73.84,139.34-99.41,214.9-57.46l-264.61,439.29ZM890,387C894.6,413.1,921.9,440.4,948,445C921.9,449.6,894.6,476.9,890,503C885.4,476.9,858.1,449.6,832,445C858.1,440.4,885.4,413.1,890,387Z"
      />
      {/* Play triangle, sitting inside the ring knockout. */}
      <path d="M401.93,523.54l-81.88-52.29c-2.3-1.44-4.88-2.3-7.47-2.3-7.76,0-14.08,6.32-14.08,14.08v104.58c0,2.59.86,5.46,2.3,7.76,4.31,6.61,12.93,8.62,19.54,4.31l81.88-52.29c1.72-1.15,3.16-2.59,4.31-4.31,4.02-6.61,2.01-15.51-4.6-19.54Z" />
    </svg>
  );
}
