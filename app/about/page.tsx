import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { getDepartments, getEmployees, getStats } from "@/lib/data";
import { formatMonthDay } from "@/lib/dates";

export const metadata = { title: "About Our Team" };

export default async function AboutPage() {
  const [employees, departments, stats] = await Promise.all([getEmployees(), getDepartments(), getStats()]);
  const groups = [...departments.map((d) => ({ d, people: employees.filter((e) => e.department?.id === d.id) })),
    { d: { id: "none", name: "Everyone else", color: "#F3EEE6" }, people: employees.filter((e) => !e.department) }].filter((g) => g.people.length);

  return (
    <div className="container-page pt-10">
      <div className="max-w-3xl">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">About our team</h1>
        <p className="text-ink-soft text-lg mt-3 leading-relaxed">This is our private corner for birthdays — a place to say thank you, share the photos and keep the memories. Only teammates who are signed in can see it.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[["People", stats.people, "bg-peach"], ["Albums", stats.albums, "bg-butter"], ["Photos", stats.photos, "bg-mint"], ["Wishes", stats.wishes, "bg-[#E9E3FA]"]].map(([l, v, c]) => (
          <div key={l as string} className={`rounded-4xl p-6 ${c}`}>
            <div className="text-4xl font-extrabold tabular-nums">{v as number}</div>
            <div className="font-bold text-ink-soft mt-1">{l as string}</div>
          </div>
        ))}
      </div>
      <div className="mt-14 flex flex-col gap-12">
        {groups.map(({ d, people }) => (
          <section key={d.id}>
            <h2 className="text-2xl font-extrabold mb-5 flex items-center gap-3"><span className="size-4 rounded-full" style={{ background: d.color }} />{d.name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {people.map((e) => (
                <Link key={e.id} href={`/people/${e.id}`} className="card p-5 flex flex-col items-center text-center gap-3 hover:shadow-lift hover:-translate-y-0.5 transition">
                  <Avatar name={e.full_name} src={e.photo} size={88} />
                  <div>
                    <div className="font-bold leading-tight">{e.full_name}</div>
                    {e.job_title && <div className="text-sm text-ink-muted mt-0.5">{e.job_title}</div>}
                  </div>
                  <span className="chip bg-sand">{formatMonthDay(e.birth_month, e.birth_day)}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
