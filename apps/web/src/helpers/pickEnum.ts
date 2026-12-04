// Merope's step views hand back GraphQL enums that include "NONE"; the API only takes real values.
export function pickEnum<T extends string>(value: string | null | undefined, allowed: readonly T[]): T | null {
  return allowed.find((option) => option === value) ?? null;
}

export function pickEnums<T extends string>(values: readonly string[], allowed: readonly T[]): T[] {
  return allowed.filter((option) => values.includes(option));
}
