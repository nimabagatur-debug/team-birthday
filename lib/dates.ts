import { DEMO_TODAY, IS_DEMO, TIME_ZONE } from "./config";

export interface YMD { y: number; m: number; d: number }

/** Today's calendar date in the team's time zone. */
export function todayInTz(tz = TIME_ZONE, now = new Date()): YMD {
  if (IS_DEMO && /^\d{4}-\d{2}-\d{2}$/.test(DEMO_TODAY)) {
    const [y, m, d] = DEMO_TODAY.split("-").map(Number);
    return { y, m, d };
  }
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Birthday date in a given year (Feb 29 falls back to Feb 28). */
export function birthdayInYear(month: number, day: number, year: number): YMD {
  if (month === 2 && day === 29 && !isLeap(year)) return { y: year, m: 2, d: 28 };
  return { y: year, m: month, d: day };
}

const toUtc = (v: YMD) => Date.UTC(v.y, v.m - 1, v.d);
export const daysBetween = (a: YMD, b: YMD) => Math.round((toUtc(b) - toUtc(a)) / 86_400_000);

export function nextBirthday(month: number, day: number, today = todayInTz()): { date: YMD; days: number } {
  let date = birthdayInYear(month, day, today.y);
  if (daysBetween(today, date) < 0) date = birthdayInYear(month, day, today.y + 1);
  return { date, days: daysBetween(today, date) };
}

/** Minutes the zone is ahead of UTC at a given instant. */
function tzOffsetMinutes(instant: Date, tz: string) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(instant);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second"));
  return Math.round((asUtc - instant.getTime()) / 60000);
}

/** ISO instant of local midnight at the start of a date in the zone. */
export function midnightIso(v: YMD, tz = TIME_ZONE) {
  const guess = new Date(toUtc(v));
  return new Date(toUtc(v) - tzOffsetMinutes(guess, tz) * 60000).toISOString();
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (m: number) => MONTHS[m - 1];
export const shortMonth = (m: number) => MONTHS[m - 1].slice(0, 3);
export const formatMonthDay = (m: number, d: number) => `${monthName(m)} ${d}`;

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" }) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
}

export function ymdToIso(v: YMD) {
  return `${v.y}-${String(v.m).padStart(2, "0")}-${String(v.d).padStart(2, "0")}`;
}

export function addDays(v: YMD, n: number): YMD {
  const t = new Date(toUtc(v) + n * 86_400_000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export function relativeTime(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); if (d < 30) return `${d} d ago`;
  return formatDate(iso, { month: "short", day: "numeric", year: "numeric" });
}
