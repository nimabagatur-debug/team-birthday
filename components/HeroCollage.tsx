import { SmartImage } from "./SmartImage";

type P = { src: string; alt: string };
const LAYOUT = [
  { pad: "pt-0", ratios: [0.78, 1.25] },
  { pad: "pt-12", ratios: [1.15, 0.72] },
  { pad: "pt-4", ratios: [0.7, 1.4] },
  { pad: "pt-20", ratios: [1.2, 0.85] },
];

export function HeroCollage({ photos }: { photos: P[] }) {
  return (
    <div className="relative">
      <Decor />
      <div className="grid grid-cols-3 md:grid-cols-4 gap-3 sm:gap-3.5 items-start">
        {LAYOUT.map((col, c) => (
          <div key={c} className={`flex flex-col gap-3 sm:gap-3.5 ${col.pad} ${c === 3 ? "hidden md:flex" : ""}`}>
            {col.ratios.map((r, j) => {
              const p = photos[(c * 2 + j) % Math.max(photos.length, 1)];
              return (
                <div key={j} className="rounded-[22px] overflow-hidden shadow-pin animate-rise" style={{ animationDelay: `${(c * 2 + j) * 90}ms` }}>
                  <SmartImage src={p?.src ?? null} alt={p?.alt ?? "Team celebration"} ratio={r} eager />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Decor() {
  return (
    <div aria-hidden className="pointer-events-none absolute -inset-6 z-10">
      <svg className="absolute -top-2 left-[30%] w-10 animate-floaty" viewBox="0 0 40 52"><ellipse cx="20" cy="18" rx="15" ry="18" fill="#E8604C" /><path d="M20 36c-2 6 3 9 0 16" stroke="#211922" strokeWidth="1.5" fill="none" /></svg>
      <svg className="absolute top-[40%] -right-1 w-8 animate-floaty [animation-delay:1.4s]" viewBox="0 0 40 52"><ellipse cx="20" cy="18" rx="15" ry="18" fill="#FFF0C2" stroke="#211922" strokeWidth="1.2" /><path d="M20 36c-2 6 3 9 0 16" stroke="#211922" strokeWidth="1.5" fill="none" /></svg>
      <svg className="absolute bottom-6 -left-2 w-9 animate-floaty [animation-delay:.7s]" viewBox="0 0 24 24"><path d="M12 2l2.6 6.6L21 9.3l-5 4.4 1.5 6.8L12 17l-5.5 3.5L8 13.7 3 9.3l6.4-.7z" fill="#DDF1E7" stroke="#211922" strokeWidth="1.1" strokeLinejoin="round" /></svg>
      <span className="absolute top-[18%] right-[22%] size-3 rounded-full bg-coral animate-floaty [animation-delay:2s]" />
      <span className="absolute bottom-[14%] right-[40%] w-4 h-2 rounded bg-[#E9E3FA] rotate-12 animate-floaty [animation-delay:.3s]" />
    </div>
  );
}
