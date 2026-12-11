"use client";

import { useEffect, useState } from "react";
import { DEMO_TODAY, IS_DEMO } from "@/lib/config";

// Demo preview of a 2027 date: count from midday of that date instead of the real clock.
const now = () => (IS_DEMO && /^\d{4}-\d{2}-\d{2}$/.test(DEMO_TODAY) ? new Date(`${DEMO_TODAY}T12:00:00+08:00`).getTime() : Date.now());

/** Live countdown to local midnight of the birthday. */
export function Countdown({ target, compact }: { target: string; compact?: boolean }) {
  const [current, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(now());
    const t = setInterval(() => setNow(now()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (current === null) return <span className="opacity-0">…</span>;
  const ms = Math.max(0, new Date(target).getTime() - current);
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  if (compact) return <span>{d > 0 ? `${d} day${d > 1 ? "s" : ""} to go` : `${h}h ${m}m to go`}</span>;
  return (
    <span className="inline-flex gap-1.5" aria-label={`${d} days ${h} hours ${m} minutes to go`}>
      {[[d, "d"], [h, "h"], [m, "m"]].map(([v, u]) => (
        <span key={u} className="rounded-xl bg-sand px-2 py-1 text-sm font-extrabold tabular-nums">{v}<span className="text-ink-muted font-semibold">{u}</span></span>
      ))}
    </span>
  );
}
