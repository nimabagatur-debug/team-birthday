import { AlbumBrowser } from "@/components/AlbumBrowser";
import { getAlbums, getDepartments } from "@/lib/data";

export const metadata = { title: "Birthday Albums" };

export default async function AlbumsPage() {
  const [albums, departments] = await Promise.all([getAlbums(), getDepartments()]);
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Birthday albums</h1>
      <p className="text-ink-soft text-lg mt-2 mb-8">Every celebration, kept forever. {albums.length} album{albums.length === 1 ? "" : "s"} so far.</p>
      <AlbumBrowser albums={albums} departments={departments} />
    </div>
  );
}
