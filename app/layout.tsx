import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { Header } from "@/components/Header";
import { YearBanner } from "@/components/YearBanner";
import { getViewer } from "@/lib/data";
import { IS_DEMO } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: "Team Birthday Album", template: "%s · Team Birthday Album" },
  description: "Celebrating our people — birthdays, albums and wishes for the whole team.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic"; // birthdays and countdowns depend on today
export const viewport: Viewport = { themeColor: "#FFFCF7" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  return (
    <html lang="en">
      <body className="min-h-screen">
        {IS_DEMO && (
          <div className="bg-ink text-center text-xs font-semibold text-white py-2 px-4">
            Demo mode — preview only, nothing is saved. Add your Supabase keys to turn on sign-in, uploads and saving.
          </div>
        )}
        {viewer && <Header viewer={viewer} />}
        {viewer && <YearBanner />}
        <main className="overflow-x-clip">{children}</main>
        {viewer && (
          <footer className="container-page py-12 text-sm text-ink-muted flex flex-col sm:flex-row gap-2 justify-between border-t border-line mt-16">
            <span>Team Birthday Album — private to our team.</span>
            <span>Made with care, one birthday at a time.</span>
          </footer>
        )}
        <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: 20, fontFamily: "inherit", fontWeight: 600 } }} />
      </body>
    </html>
  );
}
