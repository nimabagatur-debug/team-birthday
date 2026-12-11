"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";

const COLORS = ["#E8604C", "#FFE3D8", "#FFF0C2", "#DDF1E7", "#E9E3FA", "#D8B77A"];

export function celebrate(origin = { x: 0.5, y: 0.4 }) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confetti({ particleCount: 90, spread: 80, startVelocity: 38, origin, colors: COLORS, scalar: 0.9, ticks: 220 });
  setTimeout(() => confetti({ particleCount: 50, spread: 120, origin, colors: COLORS, scalar: 0.7 }), 250);
}

/** Fires once on mount (e.g. on a birthday card for today). */
export function ConfettiOnMount({ delay = 500 }: { delay?: number }) {
  useEffect(() => {
    const t = setTimeout(() => celebrate({ x: 0.5, y: 0.35 }), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return null;
}

/** Tiny always-on confetti specks for "today" cards (pure CSS). */
export function ConfettiSpecks() {
  const specks = [
    [8, 12, "#E8604C", 0], [22, 70, "#FFF0C2", 1.2], [40, 18, "#DDF1E7", 0.6], [62, 8, "#E8604C", 2], [78, 60, "#E9E3FA", 0.3],
    [90, 22, "#FFF0C2", 1.6], [70, 86, "#E8604C", 0.9], [14, 88, "#DDF1E7", 2.4], [50, 92, "#FFF0C2", 1.9],
  ] as const;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {specks.map(([l, t, c, d], i) => (
        <span key={i} className="absolute block animate-floaty rounded-[3px]"
          style={{ left: `${l}%`, top: `${t}%`, width: i % 2 ? 8 : 10, height: i % 2 ? 8 : 5, background: c, animationDelay: `${d}s`, transform: `rotate(${i * 37}deg)` }} />
      ))}
    </div>
  );
}
