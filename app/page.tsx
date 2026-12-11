import Link from "next/link";
import { ArrowRight, Cake } from "lucide-react";
import { AlbumCard } from "@/components/AlbumCard";
import { BirthdayCard } from "@/components/BirthdayCard";
import { EmptyState } from "@/components/EmptyState";
import { HeroCollage } from "@/components/HeroCollage";
import { PhotoGallery } from "@/components/PhotoGallery";
import { getAlbums, getEmployees, getRecentPhotos, getViewer } from "@/lib/data";
import { HERO_PHOTOS } from "@/lib/demo-data";
import { upcomingBirthdays } from "@/lib/birthdays";
import { monthName, todayInTz } from "@/lib/dates";
import { ALBUM_YEAR, phaseOf } from "@/lib/season";

export default async function Home() {
  const [viewer, employees, albums, photos] = await Promise.all([getViewer(), getEmployees(), getAlbums(), getRecentPhotos(24)]);
  const upcoming = upcomingBirthdays(employees, 4);
  const today = todayInTz();
  const phase = phaseOf(today);
  const thisMonth = employees.filter((e) => e.birth_month === today.m).length;
  const chip = phase === "open"
    ? `${thisMonth} birthday${thisMonth === 1 ? "" : "s"} in ${monthName(today.m)}`
    : phase === "before"
      ? `${employees.length} birthdays to celebrate in ${ALBUM_YEAR}`
      : `${employees.length} birthdays celebrated in ${ALBUM_YEAR}`;
  const heroPhotos = photos.length >= 8
    ? photos.slice(0, 8).map((p) => ({ src: p.src, alt: p.album_title ?? "Team celebration" }))
    : HERO_PHOTOS.map((p) => ({ src: p.src, alt: "Team celebration" }));
  const hasToday = upcoming[0]?.days === 0;

  return (
    <>
      {/* Hero */}
      <section className="container-page pt-8 sm:pt-12 pb-16 grid lg:grid-cols-[minmax(0,440px)_1fr] gap-10 lg:gap-14 items-center">
        <div className="flex flex-col gap-6 animate-rise">
          <span className="chip bg-butter self-start text-[13px] px-3.5 py-1.5"><Cake className="size-4" /> {chip}</span>
          <h1 className="text-[44px] sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.03em] leading-[1.02]">Celebrating Our People</h1>
          <p className="text-lg sm:text-xl text-ink-soft leading-relaxed">Every birthday is another beautiful memory we create together.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/albums" className="btn-coral">Explore Birthday Albums</Link>
            <a href="#upcoming" className="btn-soft">Upcoming Birthdays</a>
          </div>
        </div>
        <HeroCollage photos={heroPhotos} />
      </section>

      {/* Upcoming */}
      <section id="upcoming" className="container-page pb-16 scroll-mt-24">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="h-section">{phase === "before" ? `First birthdays of ${ALBUM_YEAR}` : "Upcoming birthdays"}</h2>
            <p className="text-ink-soft mt-1">Mark your calendar — and your wishes.</p>
          </div>
          <Link href="/calendar" className="hidden sm:inline-flex items-center gap-1.5 font-bold hover:text-coral-dark">Full calendar <ArrowRight className="size-4" /></Link>
        </div>
        {upcoming.length === 0 ? (
          phase === "closed"
            ? <EmptyState title={`That's a wrap on ${ALBUM_YEAR}`} text="Every birthday of the year has been celebrated. Browse the albums and memories any time." />
            : <EmptyState title="No more birthdays this year" text="An admin can add teammates and their birthdays from the admin dashboard." />
        ) : (
          <div className={`grid grid-cols-1 gap-4 sm:gap-5 [&>*]:min-w-0 sm:grid-cols-2 ${hasToday ? "lg:grid-cols-[1fr_1.4fr]" : "lg:grid-cols-2"}`}>
            {hasToday ? (
              <>
                <BirthdayCard item={upcoming[0]} />
                <div className="flex flex-col gap-4 sm:gap-5 sm:col-span-2 lg:col-span-1">
                  {upcoming.slice(1).map((u, i) => <BirthdayCard key={u.employee.id} item={u} index={i + 1} />)}
                </div>
              </>
            ) : (
              upcoming.map((u, i) => <BirthdayCard key={u.employee.id} item={u} index={i} />)
            )}
          </div>
        )}
      </section>

      {/* Recent celebrations */}
      <section className="container-page pb-16">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="h-section">Recent celebrations</h2>
            <p className="text-ink-soft mt-1">Cake, candles and a lot of laughing.</p>
          </div>
          <Link href="/albums" className="hidden sm:inline-flex items-center gap-1.5 font-bold hover:text-coral-dark">All albums <ArrowRight className="size-4" /></Link>
        </div>
        {albums.length === 0 ? (
          <EmptyState title="No albums yet" text="Albums appear here after a celebration. Admins can create one from the dashboard." />
        ) : (
          <div className="columns-2 md:columns-3 xl:columns-4 gap-4 sm:gap-5">
            {albums.slice(0, 8).map((a, i) => <AlbumCard key={a.id} album={a} index={i} />)}
          </div>
        )}
      </section>

      {/* Team memories */}
      <section className="bg-white border-y border-line py-16">
        <div className="container-page">
          <div className="flex items-end justify-between mb-6 gap-4">
            <div>
              <h2 className="h-section">Team memories</h2>
              <p className="text-ink-soft mt-1">Favourite moments from every celebration, all in one place.</p>
            </div>
            <Link href="/memories" className="hidden sm:inline-flex items-center gap-1.5 font-bold hover:text-coral-dark">See all <ArrowRight className="size-4" /></Link>
          </div>
          {photos.length ? (
            <PhotoGallery photos={photos.slice(0, 15)} viewerId={viewer!.id} isAdmin={viewer!.role === "admin"} readOnly={phaseOf() !== "open"} showAlbum columns="columns-2 md:columns-3 lg:columns-5" />
          ) : (
            <EmptyState title="No memories yet" text="Photos uploaded to any album show up here." />
          )}
        </div>
      </section>
    </>
  );
}
