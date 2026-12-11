import Link from "next/link";
import { Images } from "lucide-react";
import { SmartImage } from "./SmartImage";
import { formatDate } from "@/lib/dates";
import type { Album } from "@/lib/types";

const RATIOS = [0.8, 1.1, 0.68, 0.92, 0.75, 1];

export function AlbumCard({ album, index = 0 }: { album: Album; index?: number }) {
  return (
    <Link href={`/albums/${album.slug}`} className="group block break-inside-avoid mb-4 sm:mb-5 animate-rise" style={{ animationDelay: `${(index % 8) * 60}ms` }}>
      <div className="relative rounded-[24px] overflow-hidden">
        <SmartImage src={album.cover} alt={album.title} ratio={RATIOS[index % RATIOS.length]} imgClassName="group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/25 transition" />
        <span className="absolute top-3 left-3 chip bg-white/90 backdrop-blur"><Images className="size-3.5" /> {album.photo_count} photos</span>
        <span className="absolute bottom-3 right-3 chip bg-coral opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition text-[13px] px-3.5 py-1.5">View Album</span>
      </div>
      <div className="px-1.5 pt-2.5">
        <div className="font-bold leading-snug">{album.title}</div>
        <div className="text-[13px] text-ink-muted mt-0.5">{album.employee.full_name} · {formatDate(album.celebration_date, { month: "short", day: "numeric", year: "numeric" })}</div>
      </div>
    </Link>
  );
}
