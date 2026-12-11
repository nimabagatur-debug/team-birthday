import Link from "next/link";
import { Avatar } from "./Avatar";
import { Countdown } from "./Countdown";
import { ConfettiOnMount, ConfettiSpecks } from "./Confetti";
import { formatMonthDay } from "@/lib/dates";
import { firstName } from "@/lib/utils";
import type { Upcoming } from "@/lib/birthdays";
import { PartyPopper } from "lucide-react";

export function BirthdayCard({ item, index = 0 }: { item: Upcoming; index?: number }) {
  const { employee: e, days } = item;
  const today = days === 0;
  const href = `/people/${e.id}#wishes`;

  if (today) {
    return (
      <article className="relative overflow-hidden rounded-4xl bg-peach p-6 sm:p-7 flex flex-col gap-5 sm:col-span-2 lg:col-span-1 lg:row-span-2 animate-rise">
        <ConfettiSpecks />
        <ConfettiOnMount />
        <div className="relative flex items-center justify-between">
          <span className="chip bg-coral text-ink text-[13px] px-3.5 py-1.5"><PartyPopper className="size-4" /> Birthday today</span>
          <span className="text-sm font-bold text-ink-soft">{formatMonthDay(item.month, item.day)}</span>
        </div>
        <div className="relative flex flex-col items-center text-center gap-4 py-2">
          <div className="rounded-full p-1.5 bg-white shadow-lift">
            <Avatar name={e.full_name} src={e.photo} size={132} />
          </div>
          <div>
            <h3 className="text-[28px] font-extrabold tracking-tight leading-tight">{e.full_name}</h3>
            <p className="text-ink-soft font-semibold mt-1">{e.department?.name ?? "Our team"}{e.job_title ? ` · ${e.job_title}` : ""}</p>
          </div>
          <p className="font-hand text-[28px] leading-none text-ink">Happy birthday, {firstName(e.full_name)}!</p>
        </div>
        <Link href={href} className="relative btn-ink w-full">Send Birthday Wishes</Link>
      </article>
    );
  }

  return (
    <article className="card p-5 flex items-center gap-4 animate-rise" style={{ animationDelay: `${index * 80}ms` }}>
      <Avatar name={e.full_name} src={e.photo} size={84} rounded="xl" />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="text-lg font-extrabold leading-tight truncate">{e.full_name}</h3>
        <p className="text-sm text-ink-soft truncate">{e.department?.name ?? "Our team"} · {formatMonthDay(item.month, item.day)}</p>
        <div className="mt-1"><Countdown target={item.target} /></div>
      </div>
      <Link href={href} className="btn-soft btn-sm shrink-0 hidden sm:inline-flex">Send Birthday Wishes</Link>
      <Link href={href} className="btn-soft btn-sm shrink-0 sm:hidden" aria-label={`Send wishes to ${e.full_name}`}>Wish</Link>
    </article>
  );
}
