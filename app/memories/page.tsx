import { EmptyState } from "@/components/EmptyState";
import { PhotoGallery } from "@/components/PhotoGallery";
import { getRecentPhotos, getViewer } from "@/lib/data";
import { phaseOf } from "@/lib/season";

export const metadata = { title: "Team Memories" };

export default async function MemoriesPage() {
  const [photos, viewer] = await Promise.all([getRecentPhotos(200), getViewer()]);
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Team memories</h1>
      <p className="text-ink-soft text-lg mt-2 mb-8">Every photo from every celebration, newest first.</p>
      {photos.length ? (
        <PhotoGallery photos={photos} viewerId={viewer!.id} isAdmin={viewer!.role === "admin"} readOnly={phaseOf() !== "open"} showAlbum columns="columns-2 md:columns-3 lg:columns-4 2xl:columns-5" />
      ) : (
        <EmptyState title="No memories yet" text="Upload photos to any birthday album and they'll appear here." />
      )}
    </div>
  );
}
