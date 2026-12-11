import { ALBUM_YEAR } from "./config";
import { birthdayInYear, daysBetween, midnightIso, todayInTz } from "./dates";
import { openingDate, phaseOf } from "./season";
import type { Employee } from "./types";

export interface Upcoming { employee: Employee; days: number; year: number; month: number; day: number; target: string }

/** Birthday of an employee within the album year, and days from today (negative = already celebrated). */
export function albumBirthday(e: Employee, today = todayInTz()) {
  const date = birthdayInYear(e.birth_month, e.birth_day, ALBUM_YEAR);
  return { date, days: daysBetween(today, date), target: midnightIso(date) };
}

/** Next birthdays inside the album year only. Before the year starts, lists the first ones of the year. */
export function upcomingBirthdays(employees: Employee[], limit = 4): Upcoming[] {
  const today = todayInTz();
  const from = phaseOf(today) === "before" ? openingDate : today;
  return employees
    .map((employee) => {
      const { date, days, target } = albumBirthday(employee, today);
      return { employee, days, year: date.y, month: date.m, day: date.d, target, fromStart: daysBetween(from, date) };
    })
    .filter((u) => u.fromStart >= 0)
    .sort((a, b) => a.fromStart - b.fromStart)
    .slice(0, limit)
    .map(({ fromStart, ...u }) => { void fromStart; return u; });
}
