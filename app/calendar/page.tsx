import { CalendarView } from "@/components/CalendarView";
import { getDepartments, getEmployees } from "@/lib/data";
import { todayInTz } from "@/lib/dates";
import { ALBUM_YEAR } from "@/lib/season";

export const metadata = { title: "Birthday Calendar" };

export default async function CalendarPage() {
  const [employees, departments] = await Promise.all([getEmployees(), getDepartments()]);
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Birthday calendar</h1>
      <p className="text-ink-soft text-lg mt-2 mb-8">Every birthday of {ALBUM_YEAR}. Tap a face to send wishes.</p>
      <CalendarView employees={employees} departments={departments} today={todayInTz()} year={ALBUM_YEAR} />
    </div>
  );
}
