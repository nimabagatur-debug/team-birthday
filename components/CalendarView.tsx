"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Avatar } from "./Avatar";
import { EmptyState } from "./EmptyState";
import { birthdayInYear, daysBetween, monthName, type YMD } from "@/lib/dates";
import { cn, firstName } from "@/lib/utils";
import type { Department, Employee } from "@/lib/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({ employees, departments, today, year }: { employees: Employee[]; departments: Department[]; today: YMD; year: number }) {
  const startMonth = today.y === year ? today.m : today.y < year ? 1 : 12;
  const [cursor, setCursor] = useState({ y: year, m: startMonth });
  const [dep, setDep] = useState<string | null>(null);

  const filtered = employees.filter((e) => !dep || e.department?.id === dep);
  const byDay = useMemo(() => {
    const map = new Map<number, Employee[]>();
    filtered.forEach((e) => {
      const b = birthdayInYear(e.birth_month, e.birth_day, cursor.y);
      if (b.m === cursor.m) map.set(b.d, [...(map.get(b.d) ?? []), e]);
    });
    return map;
  }, [filtered, cursor]);

  const first = new Date(Date.UTC(cursor.y, cursor.m - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const move = (n: number) => setCursor((c) => ({ y: year, m: Math.min(12, Math.max(1, c.m + n)) }));
  const list = Array.from(byDay.entries()).sort((a, b) => a[0] - b[0]);
  const isCurrent = cursor.y === today.y && cursor.m === today.m;

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start [&>*]:min-w-0">
      <div className="card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <button onClick={() => move(-1)} disabled={cursor.m === 1} className="disabled:opacity-30 grid place-items-center size-11 rounded-full bg-sand hover:bg-[#EAE3D8]" aria-label="Previous month"><ChevronLeft className="size-5" /></button>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">{monthName(cursor.m)} <span className="text-ink-muted font-bold">{cursor.y}</span></div>
            {!isCurrent && today.y === year && <button onClick={() => setCursor({ y: year, m: today.m })} className="text-sm font-bold text-coral-dark mt-1">Back to today</button>}
          </div>
          <button onClick={() => move(1)} disabled={cursor.m === 12} className="disabled:opacity-30 grid place-items-center size-11 rounded-full bg-sand hover:bg-[#EAE3D8]" aria-label="Next month"><ChevronRight className="size-5" /></button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 -mx-1 px-1">
          {[{ id: null as string | null, name: "Everyone" }, ...departments].map((d) => (
            <button key={d.id ?? "all"} onClick={() => setDep(d.id)} aria-pressed={dep === d.id}
              className={cn("h-9 px-4 rounded-full text-sm font-bold whitespace-nowrap", dep === d.id ? "bg-ink text-white" : "bg-sand hover:bg-[#EAE3D8]")}>{d.name}</button>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-ink-muted mb-2">
          {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {cells.map((d, i) => {
            const people = d ? byDay.get(d) ?? [] : [];
            const isToday = isCurrent && d === today.d;
            return (
              <div key={i} className={cn("min-h-[64px] sm:min-h-[96px] rounded-2xl p-1.5 sm:p-2 flex flex-col gap-1 transition",
                !d && "opacity-0", people.length ? "bg-peach" : "bg-cream", isToday && "ring-2 ring-coral")}>
                {d && <span className={cn("text-xs sm:text-sm font-bold", isToday && "text-coral-dark")}>{d}</span>}
                <div className="flex flex-wrap gap-1">
                  {people.map((e) => (
                    <Link key={e.id} href={`/people/${e.id}#wishes`} title={e.full_name} className="hover:scale-110 transition">
                      <Avatar name={e.full_name} src={e.photo} size={28} className="ring-2 ring-white sm:hidden" />
                      <Avatar name={e.full_name} src={e.photo} size={36} className="ring-2 ring-white hidden sm:grid" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">Birthdays in {monthName(cursor.m)}</h2>
        {list.length === 0 && <EmptyState title="No birthdays this month" text="Try another month or team." />}
        {list.flatMap(([day, people]) => people.map((e) => {
          const days = daysBetween(today, { y: cursor.y, m: cursor.m, d: day });
          return (
            <Link key={e.id} href={`/people/${e.id}#wishes`} className="card p-3.5 flex items-center gap-3 hover:shadow-lift transition">
              <Avatar name={e.full_name} src={e.photo} size={52} rounded="xl" />
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{e.full_name}</div>
                <div className="text-sm text-ink-muted truncate">{e.department?.name ?? "Our team"}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-extrabold leading-none">{day}</div>
                <div className={cn("text-xs font-bold mt-1", days === 0 ? "text-coral-dark" : "text-ink-muted")}>
                  {days === 0 ? `Today! Wish ${firstName(e.full_name)}` : days > 0 ? `in ${days} day${days > 1 ? "s" : ""}` : "celebrated"}
                </div>
              </div>
            </Link>
          );
        }))}
      </aside>
    </div>
  );
}
