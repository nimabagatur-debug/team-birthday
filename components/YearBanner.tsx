import { Countdown } from "./Countdown";
import { ALBUM_YEAR, openingIso, phaseOf } from "@/lib/season";

/** Slim notice under the header before the album year starts and after it ends. */
export function YearBanner() {
  const phase = phaseOf();
  if (phase === "open") return null;
  if (phase === "before") {
    return (
      <div className="bg-peach border-b border-line">
        <div className="container-page py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-bold text-center">
          <span>Our {ALBUM_YEAR} Birthday Album opens on January 1, {ALBUM_YEAR}. Wishes and photos can be added from then.</span>
          <Countdown target={openingIso()} />
        </div>
      </div>
    );
  }
  return (
    <div className="bg-butter border-b border-line">
      <div className="container-page py-3 text-sm font-bold text-center">
        The {ALBUM_YEAR} Birthday Album is complete. Thank you, everyone! It&apos;s now view-only.
      </div>
    </div>
  );
}
