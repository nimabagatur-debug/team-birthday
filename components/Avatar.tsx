import { cn, initials, tintFor } from "@/lib/utils";

export function Avatar({ name, src, size = 40, className, rounded = "full" }: { name: string; src?: string | null; size?: number; className?: string; rounded?: "full" | "xl" }) {
  const r = rounded === "full" ? "rounded-full" : "rounded-3xl";
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} width={size} height={size} className={cn(r, "object-cover shrink-0 bg-sand", className)} style={{ width: size, height: size }} />;
  }
  return (
    <span aria-label={name} role="img" className={cn(r, "shrink-0 grid place-items-center font-extrabold text-ink/80 select-none", className)}
      style={{ width: size, height: size, background: tintFor(name), fontSize: Math.max(11, size * 0.36) }}>
      {initials(name)}
    </span>
  );
}
