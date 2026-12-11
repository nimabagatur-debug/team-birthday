import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-page py-24 text-center flex flex-col items-center gap-4">
      <div className="font-hand text-5xl">Oops!</div>
      <h1 className="text-3xl font-extrabold">We couldn&apos;t find that page</h1>
      <Link href="/" className="btn-coral">Back home</Link>
    </div>
  );
}
