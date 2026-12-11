"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, Download, Heart, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SmartImage } from "./SmartImage";
import { deletePhoto, togglePhotoLike } from "@/app/actions";
import { cn } from "@/lib/utils";
import type { Photo } from "@/lib/types";

export function PhotoGallery({ photos: initial, viewerId, isAdmin, showAlbum, readOnly, columns = "columns-2 md:columns-3 xl:columns-4" }: {
  photos: Photo[]; viewerId: string; isAdmin: boolean; showAlbum?: boolean; readOnly?: boolean; columns?: string;
}) {
  const [photos, setPhotos] = useState(initial);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => setPhotos(initial), [initial]);

  const like = useCallback(async (id: string) => {
    let on = false;
    setPhotos((ps) => ps.map((p) => (p.id === id ? ((on = !p.liked), { ...p, liked: on, likes: p.likes + (on ? 1 : -1) }) : p)));
    const r = await togglePhotoLike(id, on);
    if (!r.ok) {
      toast.error(r.error);
      setPhotos((ps) => ps.map((p) => (p.id === id ? { ...p, liked: !on, likes: p.likes + (on ? -1 : 1) } : p)));
    } else if (r.demo && on) toast(r.message);
  }, []);

  const remove = useCallback(async (id: string) => {
    if (!confirm("Delete this photo for everyone?")) return;
    const r = await deletePhoto(id);
    if (!r.ok) return void toast.error(r.error);
    if (r.demo) return void toast(r.message);
    toast.success(r.message);
    setOpen(null);
    setPhotos((ps) => ps.filter((p) => p.id !== id));
  }, []);

  return (
    <>
      <div className={cn(columns, "gap-4 sm:gap-5")}>
        {photos.map((p, i) => (
          <figure key={p.id} className="group relative break-inside-avoid mb-4 sm:mb-5 animate-rise" style={{ animationDelay: `${(i % 12) * 40}ms` }}>
            <button onClick={() => setOpen(i)} className="block w-full rounded-[22px] overflow-hidden" aria-label={`Open photo ${i + 1}`}>
              <SmartImage src={p.src} alt={p.caption || p.album_title || `Photo ${i + 1}`} ratio={p.width && p.height ? p.width / p.height : 0.8}
                imgClassName="group-hover:scale-[1.03]" />
            </button>
            <button onClick={() => like(p.id)} disabled={readOnly} aria-label={p.liked ? "Unlike" : "Like"} aria-pressed={p.liked}
              className={cn("absolute bottom-3 right-3 chip h-9 px-3 text-[13px] backdrop-blur transition",
                p.liked ? "bg-coral text-ink" : "bg-white/90 opacity-100 md:opacity-0 group-hover:opacity-100")}>
              <Heart className={cn("size-4", p.liked && "fill-current")} /> {p.likes}
            </button>
            {showAlbum && p.album_slug && (
              <figcaption className="px-1.5 pt-2 text-[13px] font-semibold text-ink-soft">
                <Link href={`/albums/${p.album_slug}`} className="hover:text-coral-dark">{p.album_title}</Link>
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      {open !== null && photos[open] && (
        <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} onLike={like} readOnly={readOnly}
          canDelete={(p) => isAdmin || (!readOnly && p.uploaded_by === viewerId)} onDelete={remove} />
      )}
    </>
  );
}

function Lightbox({ photos, index, onIndex, onClose, onLike, canDelete, onDelete, readOnly }: {
  photos: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void; readOnly?: boolean;
  onLike: (id: string) => void; canDelete: (p: Photo) => boolean; onDelete: (id: string) => void;
}) {
  const p = photos[index];
  const [touchX, setTouchX] = useState<number | null>(null);
  const [, start] = useTransition();
  const prev = useCallback(() => onIndex((index - 1 + photos.length) % photos.length), [index, photos.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % photos.length), [index, photos.length, onIndex]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [onClose, prev, next]);

  async function download() {
    const name = `${(p.album_title || "birthday").replace(/[^\w]+/g, "-")}-${index + 1}.jpg`;
    try {
      const blob = await (await fetch(p.src, { mode: "cors" })).blob();
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: name });
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Photo downloaded");
    } catch {
      window.open(p.src, "_blank", "noopener"); // cross-origin images: open full size instead
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#140f14]/95 backdrop-blur-sm flex flex-col animate-[rise_.25s_ease-out]" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touchX === null) return; const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 50) (dx > 0 ? prev : next)(); setTouchX(null); }}>
      <div className="flex items-center justify-between gap-3 p-3 sm:p-5 text-white">
        <div className="text-sm font-semibold opacity-80 truncate">
          {index + 1} / {photos.length}{p.uploader_name ? ` · added by ${p.uploader_name}` : ""}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => start(() => onLike(p.id))} disabled={readOnly} className={cn("btn btn-sm", p.liked ? "bg-coral text-ink" : "bg-white/10 hover:bg-white/20 text-white")} aria-pressed={p.liked}>
            <Heart className={cn("size-4", p.liked && "fill-current")} /> {p.likes}
          </button>
          <button onClick={download} className="btn btn-sm bg-white/10 hover:bg-white/20 text-white" aria-label="Download photo"><Download className="size-4" /><span className="hidden sm:inline">Download</span></button>
          {canDelete(p) && <button onClick={() => onDelete(p.id)} className="btn btn-sm bg-white/10 hover:bg-white/20 text-white" aria-label="Delete photo"><Trash2 className="size-4" /></button>}
          <button onClick={onClose} className="grid place-items-center size-10 rounded-full bg-white/10 hover:bg-white/20 text-white" aria-label="Close"><X className="size-5" /></button>
        </div>
      </div>
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-20 pb-6" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={p.id} src={p.src} alt={p.caption || "Birthday photo"} referrerPolicy="no-referrer" className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl animate-[rise_.3s_ease-out]" />
        {photos.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 sm:left-6 grid place-items-center size-12 rounded-full bg-white/10 hover:bg-white/25 text-white" aria-label="Previous photo"><ChevronLeft className="size-6" /></button>
            <button onClick={next} className="absolute right-2 sm:right-6 grid place-items-center size-12 rounded-full bg-white/10 hover:bg-white/25 text-white" aria-label="Next photo"><ChevronRight className="size-6" /></button>
          </>
        )}
      </div>
      {p.caption && <p className="text-center text-white/80 pb-5 px-4">{p.caption}</p>}
    </div>
  );
}
