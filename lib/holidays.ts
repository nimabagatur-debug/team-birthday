import { addDays, daysBetween, formatDate, todayInTz, ymdToIso, type YMD } from "./dates";
import { ALBUM_YEAR } from "./config";
import type { Employee } from "./types";

export interface Holiday { day: string; name: string } // day = YYYY-MM-DD

/** Mongolia's public holidays in 2027 (Law on Public Holidays). Admins can edit them in Admin → Holidays. */
export const DEFAULT_HOLIDAYS_2027: Holiday[] = [
  { day: "2027-01-01", name: "New Year" },
  { day: "2027-02-07", name: "Tsagaan Sar" },
  { day: "2027-02-08", name: "Tsagaan Sar" },
  { day: "2027-02-09", name: "Tsagaan Sar" },
  { day: "2027-03-08", name: "International Women's Day" },
  { day: "2027-05-20", name: "Buddha's Birthday" },
  { day: "2027-06-01", name: "Mother and Child Day" },
  { day: "2027-07-10", name: "Naadam" },
  { day: "2027-07-11", name: "Naadam" },
  { day: "2027-07-12", name: "Naadam" },
  { day: "2027-07-13", name: "Naadam" },
  { day: "2027-07-14", name: "Naadam" },
  { day: "2027-07-15", name: "Naadam" },
  { day: "2027-11-26", name: "Republic Day" },
  { day: "2027-11-29", name: "Chinggis Khaan's Birthday" },
  { day: "2027-12-29", name: "National Freedom and Independence Day" },
];

const weekday = (v: YMD) => new Date(Date.UTC(v.y, v.m - 1, v.d)).getUTCDay(); // 0 = Sunday

export function isWorkday(v: YMD, holidays: Set<string>) {
  const w = weekday(v);
  return w !== 0 && w !== 6 && !holidays.has(ymdToIso(v));
}

/** Days on which greetings may be sent: the birthday, plus the working days around it when it falls on a weekend or holiday. */
export function wishDays(e: Pick<Employee, "birth_month" | "birth_day">, holidays: Set<string>): YMD[] {
  const day = e.birth_month === 2 && e.birth_day === 29 ? 28 : e.birth_day;
  const b: YMD = { y: ALBUM_YEAR, m: e.birth_month, d: day };
  if (isWorkday(b, holidays)) return [b];
  let p = addDays(b, -1); while (!isWorkday(p, holidays)) p = addDays(p, -1);
  let n = addDays(b, 1); while (!isWorkday(n, holidays)) n = addDays(n, 1);
  return [p, b, n];
}

export interface WishStatus { open: boolean; days: YMD[]; next: YMD | null; over: boolean; message: string }

const nice = (v: YMD) => formatDate(ymdToIso(v), { weekday: "long", month: "long", day: "numeric" });
const listDays = (days: YMD[]) => days.length === 1 ? nice(days[0]) : `${days.slice(0, -1).map(nice).join(", ")} and ${nice(days[days.length - 1])}`;

export function wishStatus(e: Pick<Employee, "birth_month" | "birth_day" | "full_name">, holidays: Set<string>, today = todayInTz()): WishStatus {
  const days = wishDays(e, holidays);
  const open = days.some((d) => daysBetween(today, d) === 0);
  const next = days.find((d) => daysBetween(today, d) > 0) ?? null;
  const over = !open && !next;
  const first = e.full_name.split(/\s+/)[0];
  const message = open
    ? ""
    : over
      ? `Wishes for ${first} were open on ${listDays(days)}. They are closed now.`
      : `Wishes for ${first} can be sent on ${listDays(days)}.`;
  return { open, days, next, over, message };
}
