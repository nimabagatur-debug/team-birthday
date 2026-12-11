"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AlbumCard } from "./AlbumCard";
import { EmptyState } from "./EmptyState";
import { cn } from "@/lib/utils";
import type { Album, Department } from "@/lib/types";

export function AlbumBrowser({ albums, departments }: { albums: Album[]; departments: Department[] }) {
  const [q, setQ] = useState("");
  const [dep, setDep] = useState<string | null>(null);
  const [year, setYear] = useState<string | null>(null);
  const years = useMemo(() => Array.from(new Set(albums.map((a) => a.celebration_date.slice(0, 4)))).sort().reverse(), [albums]);
  const list = albums.filter((a) =>
    (!dep || a.employee.department?.id === dep) &&
    (!year || a.celebration_date.startsWith(year)) &&
    (!q || `${a.title} ${a.employee.full_name}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <div className="flex flex-col md:flex-row gap-3 md:items-center mb-8">
        <label className="flex items-center gap-2.5 bg-sand rounded-full h-12 px-5 md:w-80">
          <Search className="size-4 text-ink-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search albums or people" className="bg-transparent outline-none flex-1 text-[15px]" aria-label="Search albums" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          <Pill on={!dep} onClick={() => setDep(null)}>All teams</Pill>
          {departments.map((d) => <Pill key={d.id} on={dep === d.id} onClick={() => setDep(d.id)}>{d.name}</Pill>)}
          {years.length > 1 && years.map((y) => <Pill key={y} on={year === y} onClick={() => setYear(year === y ? null : y)}>{y}</Pill>)}
        </div>
      </div>
      {list.length ? (
        <div className="columns-2 md:columns-3 xl:columns-4 gap-4 sm:gap-5">
          {list.map((a, i) => <AlbumCard key={a.id} album={a} index={i} />)}
        </div>
      ) : (
        <EmptyState title="No albums match" text="Try another team or clear the search." />
      )}
    </>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={cn("h-10 px-4 rounded-full text-sm font-bold whitespace-nowrap transition", on ? "bg-ink text-white" : "bg-white shadow-pin hover:bg-sand")}>
      {children}
    </button>
  );
}
