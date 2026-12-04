import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Utility type to add optional data-testid props to component props.
 * Components can forward these when needed without forcing every caller to provide one.
 */
export type WithTestId<T> = T & {
  dataEcho?: string;
  dataTestId: string;
};
