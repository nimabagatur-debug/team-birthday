"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { ALLOWED_IMAGE_TYPES, IS_DEMO, MAX_UPLOAD_MB, MEDIA_BUCKET } from "@/lib/config";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Picks an image and uploads it straight to private storage (up to MAX_UPLOAD_MB),
 * then puts the storage path into a hidden form field called `name`.
 */
export function PhotoField({ name, folder, label = "Photo", current, round = true }: {
  name: string; folder: string; label?: string; current?: string | null; round?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(current ?? null);
  const [path, setPath] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function pick(file: File) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return void toast.error("Use a JPG, PNG, WebP or GIF image.");
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return void toast.error(`Images must be under ${MAX_UPLOAD_MB} MB.`);
    setPreview(URL.createObjectURL(file));
    if (IS_DEMO) return void toast("Demo mode — connect Supabase to save photos.");
    setBusy(true);
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const p = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabaseBrowser().storage.from(MEDIA_BUCKET).upload(p, file, { contentType: file.type, cacheControl: "31536000" });
    setBusy(false);
    if (error) { toast.error(error.message); setPreview(current ?? null); return; }
    setPath(p);
    toast.success("Photo ready — click Save to keep it.");
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <div className={cn("relative size-16 shrink-0 overflow-hidden bg-sand grid place-items-center", round ? "rounded-full" : "rounded-2xl")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt="" className="w-full h-full object-cover" /> : <ImagePlus className="size-5 text-ink-muted" />}
          {busy && <div className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="size-5 animate-spin" /></div>}
        </div>
        <button type="button" onClick={() => input.current?.click()} className="btn-soft btn-sm" disabled={busy}>
          {busy ? "Uploading…" : preview ? "Change photo" : "Choose photo"}
        </button>
        {path && <button type="button" onClick={() => { setPath(""); setPreview(current ?? null); }} className="grid place-items-center size-9 rounded-full hover:bg-sand" aria-label="Undo"><X className="size-4" /></button>}
      </div>
      <p className="text-xs text-ink-muted mt-1.5">JPG, PNG, WebP or GIF, up to {MAX_UPLOAD_MB} MB. Square photos look best.</p>
      <input ref={input} type="file" accept={ALLOWED_IMAGE_TYPES.join(",")} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
      <input type="hidden" name={name} value={path} />
    </div>
  );
}
