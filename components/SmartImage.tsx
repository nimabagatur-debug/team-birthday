"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn, tintFor } from "@/lib/utils";

/** Image with a shimmer while loading and a soft pastel tile if it can't load. */
export function SmartImage({ src, alt, className, ratio, imgClassName, eager }: {
  src: string | null; alt: string; className?: string; ratio?: number | null; imgClassName?: string; eager?: boolean;
}) {
  const [state, setState] = useState<"loading" | "ok" | "error">(src ? "loading" : "error");
  return (
    <div className={cn("relative overflow-hidden", className)} style={ratio ? { aspectRatio: String(ratio) } : undefined}>
      {state !== "ok" && (
        <div className={cn("absolute inset-0", state === "loading" ? "skeleton" : "grid place-items-center")} style={state === "error" ? { background: tintFor(alt) } : undefined}>
          {state === "error" && <ImageOff className="size-6 text-ink/30" aria-hidden />}
        </div>
      )}
      {src && state !== "error" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer"
          onLoad={() => setState("ok")} onError={() => setState("error")}
          className={cn("w-full h-full object-cover transition duration-700", state === "ok" ? "opacity-100" : "opacity-0", imgClassName)} />
      )}
    </div>
  );
}
