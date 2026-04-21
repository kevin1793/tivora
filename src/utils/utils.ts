// utils/dateUtils.ts

export function formatDate(value: string): string {
  if (!value) return "—";

  const date = new Date(value);
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}