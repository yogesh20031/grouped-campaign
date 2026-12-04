/**
 * Formats a SCREAMING_SNAKE_CASE enum value into a more readable format.
 * e.g. "PRODUCT_DEMO" -> "Product Demo", "NONE" -> "None"
 *
 * @param value - The enum string to format.
 * @returns A formatted string or an empty string if value is null/undefined.
 */
export const sanitizeEnum = (
  value: string | null | undefined,
  options?: { removeSpaces?: boolean },
): string => {
  if (!value) return "";
  if (value === "NONE") return "None";

  const result = value
    .split("_")
    .filter(Boolean)
    .map((word) =>
      word.toUpperCase() === "UGC"
        ? "UGC"
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join(" ");

  return options?.removeSpaces ? result.replace(/\s+/g, "") : result;
};
