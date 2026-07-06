/* ================= DATE UTILS ================= */

export type DateRange = {
  start: Date;
  end: Date;
};

/* ---------- Basic helpers ---------- */

// Parses a "YYYY-MM-DD" string as local midnight instead of UTC midnight,
// so it doesn't shift a day when later formatted in the local timezone.
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Normalizes a field that might be a "YYYY-MM-DD" string, a Firestore
// Timestamp (has .toDate()), or already a Date — used by the intent engine
// so any module's date-ish field can be filtered the same way.
export function toComparableDate(value: unknown): Date | undefined {
  if (!value) return undefined;

  if (value instanceof Date) return value;

  if (typeof value === "string") {
    return /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? parseLocalDate(value)
      : new Date(value);
  }

  if (typeof (value as any)?.toDate === "function") {
    return (value as any).toDate();
  }

  return undefined;
}

export function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

/* ---------- Week ---------- */

export function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = x.getDay(); // 0 = Sunday
  const diff = x.getDate() - day;
  return startOfDay(new Date(x.setDate(diff)));
}

export function endOfWeek(d: Date) {
  const start = startOfWeek(d);
  return endOfDay(new Date(start.setDate(start.getDate() + 6)));
}

/* ---------- Month ---------- */

export function startOfMonth(d: Date) {
  return startOfDay(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function endOfMonth(d: Date) {
  return endOfDay(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

/* ---------- Year ---------- */

export function startOfYear(d: Date) {
  return startOfDay(new Date(d.getFullYear(), 0, 1));
}

export function endOfYear(d: Date) {
  return endOfDay(new Date(d.getFullYear(), 11, 31));
}

/* ---------- Relative ranges ---------- */

export function lastNDays(n: number): DateRange {
  const end = endOfDay(new Date());
  const start = startOfDay(new Date(Date.now() - n * 86400000));
  return { start, end };
}

export function thisWeek(): DateRange {
  const now = new Date();
  return { start: startOfWeek(now), end: endOfWeek(now) };
}

export function lastWeek(): DateRange {
  const now = new Date();
  const last = new Date(now.setDate(now.getDate() - 7));
  return { start: startOfWeek(last), end: endOfWeek(last) };
}

export function thisMonth(): DateRange {
  const now = new Date();
  return { start: startOfMonth(now), end: endOfMonth(now) };
}

export function lastMonth(): DateRange {
  const now = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return { start: startOfMonth(last), end: endOfMonth(last) };
}

export function thisYear(): DateRange {
  const now = new Date();
  return { start: startOfYear(now), end: endOfYear(now) };
}

export function lastYear(): DateRange {
  const last = new Date(new Date().getFullYear() - 1, 0, 1);
  return { start: startOfYear(last), end: endOfYear(last) };
}