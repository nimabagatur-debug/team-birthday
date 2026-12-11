export default function Loading() {
  return (
    <div className="container-page pt-10" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-12 w-72 rounded-2xl mb-8" />
      <div className="columns-2 md:columns-3 xl:columns-4 gap-5">
        {[220, 300, 180, 260, 340, 200, 280, 240].map((h, i) => <div key={i} className="skeleton rounded-[22px] mb-5" style={{ height: h }} />)}
      </div>
    </div>
  );
}
