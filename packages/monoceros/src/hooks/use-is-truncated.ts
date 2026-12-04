import type { DependencyList, RefObject } from "react";
import { useEffect, useState } from "react";

/**
 * True once `ref`'s content overflows its box (a `truncate`/text-ellipsis
 * element clipping its text) — so a tooltip can be shown only when there's
 * something extra to reveal, not on every row regardless of fit. Re-measures
 * on resize (ResizeObserver, falling back to the window resize event) and
 * whenever `deps` changes (e.g. the text itself, or an edit-mode toggle that
 * swaps the element for an input).
 */
export function useIsTextTruncated(
  ref: RefObject<HTMLElement | null>,
  deps: DependencyList = [],
): boolean {
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      setIsTruncated(false);
      return;
    }

    const update = () => {
      setIsTruncated(element.scrollWidth > element.clientWidth);
    };

    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);

  return isTruncated;
}
