import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Images } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { PhotoGallery } from "@/components/PhotoGallery";
import { PhotoUploader } from "@/components/PhotoUploader";
import { ShareButton } from "@/components/ShareButton";
import { SmartImage } from "@/components/SmartImage";
import { WishesWall } from "@/components/WishesWall";
import { getAlbum, getAlbumPhotos, getHolidaySet, getViewer, getWishes } from "@/lib/data";
import { wishStatus } from "@/lib/holidays";
import { formatDate, formatMonthDay } from "@/lib/dates";
import { ALBUM_YEAR, phaseOf } from "@/lib/season";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const album = await getAlbum((await params).slug);
  return { title: album?.title ?? "Album" };
}

export default async function AlbumPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [album, viewer] = await Promise.all([getAlbum(slug), getViewer()]);
  if (!album || !viewer) notFound();
  const year = Number(album.celebration_date.slice(0, 4));
  const [photos, wishes, holidays] = await Promise.all([getAlbumPhotos(album.id), getWishes(album.employee.id, year), getHolidaySet()]);
  const e = album.employee;
  const phase = phaseOf();
  const open = phase === "open";
  const status = wishStatus(e, holidays);
  const isSelf = viewer.employee_id === e.id;
  const closedNote = !open
    ? (phase === "before" ? `Opens on January 1, ${ALBUM_YEAR}.` : `The ${ALBUM_YEAR} album is complete and view-only.`)
    : status.open ? undefined : status.message;

  return (
    <article>
      <section className="container-page pt-6">
        <Link href="/albums" className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink mb-4"><ArrowLeft className="size-4" /> All albums</Link>
        <div className="relative rounded-[32px] overflow-hidden">
          <SmartImage src={album.cover ?? photos[0]?.src ?? null} alt={album.title} className="h-[320px] sm:h-[440px] lg:h-[520px]" eager />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 text-white">
            <div className="flex items-end gap-4 sm:gap-5">
              <div className="rounded-full p-1 bg-white shrink-0"><Avatar name={e.full_name} src={e.photo} size={84} /></div>
              <div>
                <div className="text-sm font-bold text-white/80">{e.full_name} · {e.department?.name}</div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-1">{album.title}</h1>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-white/85">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" /> Celebrated {formatDate(album.celebration_date)}</span>
                  <span className="inline-flex items-center gap-1.5"><Images className="size-4" /> {photos.length} photos</span>
                  <span>Birthday: {formatMonthDay(e.birth_month, e.birth_day)}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              {open && <a href="#upload" className="btn-coral btn-sm">Add photos</a>}
              <ShareButton title={album.title} className="btn btn-sm bg-white text-ink hover:bg-cream" />
            </div>
          </div>
        </div>
        {album.description && <p className="max-w-3xl text-lg text-ink-soft leading-relaxed mt-6">{album.description}</p>}
      </section>

      <section className="container-page mt-10">
        {photos.length ? (
          <PhotoGallery photos={photos} viewerId={viewer.id} isAdmin={viewer.role === "admin"} readOnly={!open} />
        ) : (
          <EmptyState title="No photos yet" text="Be the first to add photos from this celebration." />
        )}
      </section>

      {open && (
        <section id="upload" className="container-page mt-10 scroll-mt-24">
          <h2 className="h-section mb-4">Add your photos</h2>
          <PhotoUploader albumId={album.id} viewerId={viewer.id} />
        </section>
      )}

      <div className="container-page mt-16">
        <WishesWall wishes={wishes} employeeId={e.id} employeeName={e.full_name} year={year} albumId={album.id} viewer={viewer} canWrite={open && status.open && !isSelf} closedNote={closedNote} reactionsOpen={open} />
      </div>
    </article>
  );
}
