import { ALBUM_YEAR } from "./config";
import { midnightIso, todayInTz, type YMD } from "./dates";

export type Phase = "before" | "open" | "closed";

/** before: waiting for Jan 1 · open: during the album year · closed: the year is over (read-only). */
export function phaseOf(today: YMD = todayInTz()): Phase {
  if (today.y < ALBUM_YEAR) return "before";
  if (today.y > ALBUM_YEAR) return "closed";
  return "open";
}

export const openingDate: YMD = { y: ALBUM_YEAR, m: 1, d: 1 };
export const openingIso = () => midnightIso(openingDate);
export const inAlbumYear = (isoDate: string) => isoDate.startsWith(`${ALBUM_YEAR}-`);
export { ALBUM_YEAR };
