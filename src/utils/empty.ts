export const isEmpty = (value: unknown): value is null | undefined | string | any[] | Record<string, unknown> => {
  if (value === null || value === undefined || value === 'undefined') return true; // Check for null or undefined
  if (typeof value === "string" && value.trim() === "") return true; // Empty or whitespace string
  if (Array.isArray(value) && value.length === 0) return true; // Empty array
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
  ) return true; // Empty object
  return false;
}