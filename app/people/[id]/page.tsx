import { notFound } from "next/navigation";
import { AlbumCard } from "@/components/AlbumCard";
import { Avatar } from "@/components/Avatar";
import { ConfettiOnMount, ConfettiSpecks } from "@/components/Confetti";
import { Countdown } from "@/components/Countdown";
import { WishesWall } from "@/components/WishesWall";
import { getAlbums, getEmployee, getHolidaySet, getViewer, getWishes } from "@/lib/data";
import { wishStatus } from "@/lib/holidays";
import { formatDate, formatMonthDay, ymdToIso } from "@/lib/dates";
import { albumBirthday } from "@/lib/birthdays";
import { ALBUM_YEAR, phaseOf } from "@/lib/season";
import { firstName } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const e = await getEmployee((await params).id);
  return { title: e ? `${e.full_name}'s birthday` : "Birthday" };
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [e, viewer, albums] = await Promise.all([getEmployee(id), getViewer(), getAlbums()]);
  if (!e || !viewer) notFound();
  const bday = albumBirthday(e);
  const isToday = bday.days === 0;
  const phase = phaseOf();
  const open = phase === "open";
  const [wishes, holidays] = await Promise.all([getWishes(e.id, ALBUM_YEAR), getHolidaySet()]);
  const status = wishStatus(e, holidays);
  const isSelf = viewer.employee_id === e.id;
  const note = isSelf ? (status.open ? undefined : status.message || undefined)
    : !open ? (phase === "before" ? `Wishes open in ${ALBUM_YEAR}. ${status.message}` : `The ${ALBUM_YEAR} album is complete and view-only.`)
    : status.open ? undefined : status.message;
  const theirAlbums = albums.filter((a) => a.employee.id === e.id);

  return (
    <div className="container-page pt-8">
      <section className={`relative overflow-hidden rounded-[32px] p-6 sm:p-10 flex flex-col md:flex-row items-center gap-6 md:gap-10 ${isToday ? "bg-peach" : "bg-white shadow-pin"}`}>
        {isToday && <><ConfettiSpecks /><ConfettiOnMount /></>}
        <div className="relative rounded-full p-1.5 bg-white shadow-lift"><Avatar name={e.full_name} src={e.photo} size={150} /></div>
        <div className="relative text-center md:text-left flex-1">
          {isToday && <div className="font-hand text-3xl mb-1">It&apos;s {firstName(e.full_name)}&apos;s birthday!</div>}
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">{e.full_name}</h1>
          <p className="text-ink-soft font-semibold mt-2">{[e.job_title, e.department?.name].filter(Boolean).join(" · ")}</p>
          <div className="mt-4 flex flex-wrap gap-3 items-center justify-center md:justify-start">
            <span className="chip bg-butter text-[13px] px-3.5 py-1.5">Birthday {formatMonthDay(e.birth_month, e.birth_day)}</span>
            {bday.days > 0 && <Countdown target={bday.target} />}
            {bday.days < 0 && <span className="text-sm font-semibold text-ink-muted">Celebrated on {formatDate(ymdToIso(bday.date))}</span>}
          </div>
          {e.bio && <p className="mt-4 text-ink-soft max-w-xl">{e.bio}</p>}
        </div>
      </section>

      <div className="mt-12">
        <WishesWall wishes={wishes} employeeId={e.id} employeeName={e.full_name} year={ALBUM_YEAR} viewer={viewer}
          canWrite={open && status.open && !isSelf} closedNote={note} reactionsOpen={open} />
      </div>

      {theirAlbums.length > 0 && (
        <section className="mt-16">
          <h2 className="h-section mb-6">{firstName(e.full_name)}&apos;s albums</h2>
          <div className="columns-2 md:columns-3 xl:columns-4 gap-4 sm:gap-5">
            {theirAlbums.map((a, i) => <AlbumCard key={a.id} album={a} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
