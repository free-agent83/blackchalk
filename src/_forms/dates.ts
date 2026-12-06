/**
 * Small date helpers the date picker and the date fields share. Dates are compared and shown by
 * calendar day in local time, never by time of day. Internal.
 */
export type DisabledDates = Date[] | ((date: Date) => boolean);

export interface SketchDateRange {
  from: Date | null;
  to: Date | null;
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Whole-day comparison: negative when `a` is before `b`. */
export const compareDays = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime();

/** True when `date` may not be chosen: outside `min`/`max`, or named by `disabledDates`. */
export function isDateBlocked(date: Date, min?: Date, max?: Date, disabledDates?: DisabledDates): boolean {
  if (min && compareDays(date, min) < 0) return true;
  if (max && compareDays(date, max) > 0) return true;
  if (!disabledDates) return false;
  return typeof disabledDates === "function" ? disabledDates(date) : disabledDates.some((d) => sameDay(d, date));
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/** `2026-12-06`, also what a form submits. */
export const formatISODate = (d: Date) => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Strict `YYYY-MM-DD` (a `/` also works), two digits for month and day, so a half-typed date is
 * never read as a real one. Returns null for anything that is not a real date.
 */
export function parseISODate(text: string): Date | null {
  const m = /^\s*(\d{4})[-/](\d{2})[-/](\d{2})\s*$/.exec(text);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null;
}
