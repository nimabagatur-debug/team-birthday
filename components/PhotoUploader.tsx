"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { registerPhotos } from "@/app/actions";
import { ALLOWED_IMAGE_TYPES, IS_DEMO, MAX_FILES_PER_UPLOAD, MAX_UPLOAD_MB, MEDIA_BUCKET } from "@/lib/config";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface Item { file: File; url: string; width: number | null; height: number | null }

const dims = (url: string) =>
  new Promise<{ width: number | null; height: number | null }>((res) => {
    const img = new Image();
    img.onload = () => res({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => res({ width: null, height: null });
    img.src = url;
  });

export function PhotoUploader({ albumId, viewerId }: { albumId: string; viewerId: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function add(list: FileList | File[]) {
    const files = Array.from(list);
    const ok: Item[] = [];
    for (const f of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(f.type)) { toast.error(`${f.name}: use JPG, PNG, WebP or GIF`); continue; }
      if (f.size > MAX_UPLOAD_MB * 1024 * 1024) { toast.error(`${f.name} is over ${MAX_UPLOAD_MB} MB`); continue; }
      const url = URL.createObjectURL(f);
      ok.push({ file: f, url, ...(await dims(url)) });
    }
    setItems((cur) => {
      const merged = [...cur, ...ok];
      if (merged.length > MAX_FILES_PER_UPLOAD) toast.error(`Up to ${MAX_FILES_PER_UPLOAD} photos at a time`);
      return merged.slice(0, MAX_FILES_PER_UPLOAD);
    });
  }

  function removeItem(i: number) {
    setItems((cur) => { URL.revokeObjectURL(cur[i].url); return cur.filter((_, j) => j !== i); });
  }

  async function upload() {
    if (!items.length) return;
    if (IS_DEMO) { toast("Demo mode — connect Supabase to upload photos."); return; }
    setBusy(true); setProgress(0);
    const supabase = supabaseBrowser();
    const saved: { path: string; width: number | null; height: number | null }[] = [];
    for (const [i, it] of items.entries()) {
      const ext = it.file.type.split("/")[1].replace("jpeg", "jpg");
      const path = `photos/${albumId}/${viewerId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, it.file, { contentType: it.file.type, cacheControl: "31536000" });
      if (error) toast.error(`${it.file.name}: ${error.message}`);
      else saved.push({ path, width: it.width, height: it.height });
      setProgress(Math.round(((i + 1) / items.length) * 100));
    }
    if (saved.length) {
      const r = await registerPhotos(albumId, saved);
      if (r.ok) { toast.success(r.message ?? "Photos added"); items.forEach((it) => URL.revokeObjectURL(it.url)); setItems([]); router.refresh(); }
      else toast.error(r.error);
    }
    setBusy(false);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={cn("rounded-3xl border-2 border-dashed px-6 py-10 text-center transition flex flex-col items-center gap-3",
          drag ? "border-coral bg-peach/60 scale-[1.01]" : "border-line bg-cream")}>
        <span className="grid place-items-center size-14 rounded-full bg-peach"><UploadCloud className="size-6" /></span>
        <div className="font-extrabold text-lg">Drop your celebration photos here</div>
        <p className="text-sm text-ink-muted">JPG, PNG, WebP or GIF · up to {MAX_UPLOAD_MB} MB each · {MAX_FILES_PER_UPLOAD} at a time</p>
        <button type="button" onClick={() => input.current?.click()} className="btn-soft btn-sm mt-1"><ImagePlus className="size-4" /> Choose photos</button>
        <input ref={input} type="file" accept={ALLOWED_IMAGE_TYPES.join(",")} multiple hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      </div>

      {items.length > 0 && (
        <div className="mt-5">
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
            {items.map((it, i) => (
              <div key={it.url} className="relative aspect-square rounded-2xl overflow-hidden bg-sand animate-rise">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt="" className="w-full h-full object-cover" />
                {!busy && (
                  <button onClick={() => removeItem(i)} className="absolute top-1.5 right-1.5 grid place-items-center size-7 rounded-full bg-white/95" aria-label="Remove">
                    <X className="size-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4">
            <button onClick={upload} disabled={busy} className="btn-coral">
              {busy ? <><Loader2 className="size-4 animate-spin" /> Uploading {progress}%</> : `Upload ${items.length} photo${items.length > 1 ? "s" : ""}`}
            </button>
            {!busy && <button onClick={() => { items.forEach((it) => URL.revokeObjectURL(it.url)); setItems([]); }} className="text-sm font-bold text-ink-muted hover:text-ink">Clear</button>}
          </div>
        </div>
      )}
    </div>
  );
}
