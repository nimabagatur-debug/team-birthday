export { clsx as cn } from "clsx";

const TINTS = ["#FFE3D8", "#FFF0C2", "#DDF1E7", "#E9E3FA", "#F6DDE5"];
export function tintFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}
export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}
export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60) || "album";
}
export const firstName = (n: string) => n.split(/\s+/)[0] ?? n;
