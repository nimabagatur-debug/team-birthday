import Link from "next/link";
import { redirect } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/ActionForm";
import { Avatar } from "@/components/Avatar";
import { SmartImage } from "@/components/SmartImage";
import { PhotoField } from "@/components/PhotoField";
import * as A from "./actions";
import { getAlbums, getAllWishesForAdmin, getDepartments, getEmployees, getHolidays, getRecentPhotos, getUsersAndInvites, getViewer } from "@/lib/data";
import { formatDate, formatMonthDay, relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { displayLogin } from "@/lib/config";
import type { Album, Department, Employee } from "@/lib/types";

export const metadata = { title: "Admin" };

const TABS = [
  ["employees", "Employees"], ["departments", "Departments"], ["albums", "Albums"],
  ["photos", "Photos"], ["wishes", "Wishes"], ["holidays", "Holidays"], ["users", "Users & permissions"],
] as const;
type Tab = (typeof TABS)[number][0];

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await getViewer();
  if (viewer?.role !== "admin") redirect("/");
  const requested = (await searchParams).tab;
  const tab = (TABS.find(([t]) => t === requested)?.[0] ?? "employees") as Tab;
  const [employees, departments] = await Promise.all([getEmployees(), getDepartments()]);

  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl font-extrabold tracking-tight">Admin dashboard</h1>
      <p className="text-ink-soft mt-2 mb-6">Manage people, birthdays, albums and who can sign in.</p>
      <nav className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-1 px-1" aria-label="Admin sections">
        {TABS.map(([t, l]) => (
          <Link key={t} href={`/admin?tab=${t}`} className={cn("h-11 px-5 inline-flex items-center rounded-full font-bold text-sm whitespace-nowrap", tab === t ? "bg-ink text-white" : "bg-white shadow-pin hover:bg-sand")}>{l}</Link>
        ))}
      </nav>
      {tab === "employees" && <EmployeesTab employees={employees} departments={departments} />}
      {tab === "departments" && <DepartmentsTab departments={departments} employees={employees} />}
      {tab === "albums" && <AlbumsTab employees={employees} />}
      {tab === "photos" && <PhotosTab />}
      {tab === "wishes" && <WishesTab />}
      {tab === "holidays" && <HolidaysTab />}
      {tab === "users" && <UsersTab employees={employees} viewerId={viewer.id} />}
    </div>
  );
}

const Panel = ({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) => (
  <section className={cn("card p-5 sm:p-6", className)}><h2 className="text-lg font-extrabold mb-4">{title}</h2>{children}</section>
);

function DeleteButton({ action, fields, confirmText }: { action: (f: FormData) => Promise<import("@/lib/types").ActionResult>; fields: Record<string, string>; confirmText: string }) {
  return (
    <ActionForm action={action} confirmText={confirmText} submitLabel={<Trash2 className="size-4" />} submitClass="grid place-items-center size-9 rounded-full hover:bg-peach text-ink-muted hover:text-coral-dark">
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
    </ActionForm>
  );
}

/* ── Employees ── */
function EmployeeFields({ e, departments }: { e?: Employee; departments: Department[] }) {
  const bday = e ? `2000-${String(e.birth_month).padStart(2, "0")}-${String(e.birth_day).padStart(2, "0")}` : "";
  return (
    <div className="grid sm:grid-cols-2 gap-4 [&>*]:min-w-0">
      {e && <input type="hidden" name="id" value={e.id} />}
      <div><label className="label">Full name</label><input name="full_name" className="input" defaultValue={e?.full_name} required /></div>
      <div><label className="label">Birthday <span className="font-normal text-ink-muted">(year is ignored)</span></label><input name="birthday" type="date" className="input" defaultValue={bday} required /></div>
      <div><label className="label">Department</label>
        <select name="department_id" className="input" defaultValue={e?.department?.id ?? ""}>
          <option value="">—</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select></div>
      <div><label className="label">Job title</label><input name="job_title" className="input" defaultValue={e?.job_title ?? ""} /></div>
      <div><label className="label">Work e-mail <span className="font-normal text-ink-muted">(links their login)</span></label><input name="email" type="email" className="input" defaultValue={e?.email ?? ""} /></div>
      <div><PhotoField name="photo_path" folder="people" label="Employee photo" current={e?.photo} />
        {e?.photo_path && <label className="flex items-center gap-2 text-sm mt-2"><input type="checkbox" name="remove_photo" /> Remove admin-set photo</label>}
        <p className="text-xs text-ink-muted mt-1">If the person uploads their own profile picture, theirs is shown instead.</p></div>
      <div className="sm:col-span-2"><label className="label">Short bio</label><textarea name="bio" rows={2} className="input h-auto py-3" defaultValue={e?.bio ?? ""} /></div>
    </div>
  );
}

function EmployeesTab({ employees, departments }: { employees: Employee[]; departments: Department[] }) {
  return (
    <div className="grid xl:grid-cols-[1fr_420px] gap-6 items-start [&>*]:min-w-0">
      <Panel title={`Employees (${employees.length})`}>
        <ul className="divide-y divide-line">
          {employees.map((e) => (
            <li key={e.id} className="py-3">
              <details className="group">
                <summary className="flex items-center gap-3 cursor-pointer list-none">
                  <Avatar name={e.full_name} src={e.photo} size={44} />
                  <div className="flex-1 min-w-0"><div className="font-bold truncate">{e.full_name}</div><div className="text-sm text-ink-muted truncate">{e.department?.name ?? "No department"} · {formatMonthDay(e.birth_month, e.birth_day)}</div></div>
                  <span className="grid place-items-center size-9 rounded-full hover:bg-sand"><Pencil className="size-4" /></span>
                  <DeleteButton action={A.deleteEmployee} fields={{ id: e.id }} confirmText={`Delete ${e.full_name}? Their albums and wishes are deleted too.`} />
                </summary>
                <ActionForm action={A.saveEmployee} className="mt-4 p-4 rounded-3xl bg-cream flex flex-col gap-4" submitLabel="Save changes">
                  <EmployeeFields e={e} departments={departments} />
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Add employee" className="xl:sticky xl:top-24">
        <ActionForm action={A.saveEmployee} className="flex flex-col gap-4" submitLabel="Add employee" resetOnSuccess>
          <EmployeeFields departments={departments} />
        </ActionForm>
      </Panel>
    </div>
  );
}

/* ── Departments ── */
function DepartmentsTab({ departments, employees }: { departments: Department[]; employees: Employee[] }) {
  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start [&>*]:min-w-0">
      <Panel title="Departments">
        <ul className="divide-y divide-line">
          {departments.map((d) => (
            <li key={d.id} className="py-3 flex items-center gap-3">
              <ActionForm action={A.saveDepartment} className="flex-1 flex flex-wrap items-center gap-3" submitLabel="Save" submitClass="btn-soft btn-sm">
                <input type="hidden" name="id" value={d.id} />
                <input type="color" name="color" defaultValue={d.color} className="size-10 rounded-full overflow-hidden border-0 bg-transparent cursor-pointer" aria-label="Colour" />
                <input name="name" defaultValue={d.name} className="input flex-1 min-w-[160px]" aria-label="Name" />
                <span className="text-sm text-ink-muted w-24">{employees.filter((e) => e.department?.id === d.id).length} people</span>
              </ActionForm>
              <DeleteButton action={A.deleteDepartment} fields={{ id: d.id }} confirmText={`Delete ${d.name}? People stay, without a department.`} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Add department">
        <ActionForm action={A.saveDepartment} className="flex flex-col gap-4" submitLabel="Add department" resetOnSuccess>
          <div><label className="label">Name</label><input name="name" className="input" required /></div>
          <div><label className="label">Colour</label><input type="color" name="color" defaultValue="#FFE3D8" className="h-12 w-20 rounded-2xl" /></div>
        </ActionForm>
      </Panel>
    </div>
  );
}

/* ── Albums ── */
function AlbumFields({ a, employees }: { a?: Album; employees: Employee[] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 [&>*]:min-w-0">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="sm:col-span-2"><label className="label">Celebration title</label><input name="title" className="input" defaultValue={a?.title} placeholder="e.g. Davaakhuu's birthday" required /></div>
      <div><label className="label">Birthday person</label>
        <select name="employee_id" className="input" defaultValue={a?.employee.id ?? ""} required>
          <option value="" disabled>Choose…</option>{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}
        </select></div>
      <div><label className="label">Celebration date</label><input name="celebration_date" type="date" min="2027-01-01" max="2027-12-31" className="input" defaultValue={a?.celebration_date} required /></div>
      <div className="sm:col-span-2"><label className="label">Description</label><textarea name="description" rows={2} className="input h-auto py-3" defaultValue={a?.description ?? ""} /></div>
      <div className="sm:col-span-2"><PhotoField name="cover_path" folder="covers" label="Cover photo" current={a?.cover} round={false} /></div>
    </div>
  );
}

async function AlbumsTab({ employees }: { employees: Employee[] }) {
  const albums = await getAlbums();
  return (
    <div className="grid xl:grid-cols-[1fr_420px] gap-6 items-start [&>*]:min-w-0">
      <Panel title={`Albums (${albums.length})`}>
        <ul className="divide-y divide-line">
          {albums.map((a) => (
            <li key={a.id} className="py-3">
              <details>
                <summary className="flex items-center gap-3 cursor-pointer list-none">
                  <SmartImage src={a.cover} alt={a.title} className="size-14 rounded-2xl shrink-0" />
                  <div className="flex-1 min-w-0"><div className="font-bold truncate">{a.title}</div><div className="text-sm text-ink-muted truncate">{a.employee.full_name} · {formatDate(a.celebration_date)} · {a.photo_count} photos</div></div>
                  <Link href={`/albums/${a.slug}`} className="btn-soft btn-sm hidden sm:inline-flex">Open</Link>
                  <span className="grid place-items-center size-9 rounded-full hover:bg-sand"><Pencil className="size-4" /></span>
                  <DeleteButton action={A.deleteAlbum} fields={{ id: a.id }} confirmText={`Delete "${a.title}" with all its photos?`} />
                </summary>
                <ActionForm action={A.saveAlbum} className="mt-4 p-4 rounded-3xl bg-cream flex flex-col gap-4" submitLabel="Save album">
                  <AlbumFields a={a} employees={employees} />
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Create album" className="xl:sticky xl:top-24">
        <ActionForm action={A.saveAlbum} className="flex flex-col gap-4" submitLabel="Create album" resetOnSuccess>
          <AlbumFields employees={employees} />
        </ActionForm>
      </Panel>
    </div>
  );
}

/* ── Photos ── */
async function PhotosTab() {
  const photos = await getRecentPhotos(120);
  return (
    <Panel title={`Latest uploads (${photos.length})`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {photos.map((p) => (
          <div key={p.id} className="relative group">
            <SmartImage src={p.src} alt={p.album_title ?? "Photo"} ratio={1} className="rounded-2xl" />
            <div className="mt-1.5 text-xs text-ink-muted truncate">{p.album_title}{p.uploader_name ? ` · ${p.uploader_name}` : ""}</div>
            <div className="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition">
              <ActionForm action={A.setAlbumCover} submitLabel="Cover" submitClass="chip bg-white h-8 px-2.5">
                <input type="hidden" name="album_id" value={p.album_id} /><input type="hidden" name="src" value={p.path ?? p.src} />
              </ActionForm>
              <div className="bg-white rounded-full"><DeleteButton action={A.adminDeletePhoto} fields={{ id: p.id }} confirmText="Delete this photo?" /></div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ── Wishes ── */
async function WishesTab() {
  const wishes = await getAllWishesForAdmin();
  return (
    <Panel title={`Birthday wishes (${wishes.length})`}>
      <ul className="divide-y divide-line">
        {wishes.map((w) => (
          <li key={w.id} className="py-3 flex gap-3 items-start">
            <Avatar name={w.author_name} size={36} />
            <div className="flex-1 min-w-0">
              <div className="text-sm"><b>{w.author_name}</b> → <b>{w.employee_name}</b> <span className="text-ink-muted">· {relativeTime(w.created_at)}</span></div>
              <p className={cn("mt-1", w.handwritten && "font-hand text-xl")}>{w.message}</p>
            </div>
            <DeleteButton action={A.adminDeleteWish} fields={{ id: w.id }} confirmText="Delete this wish?" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ── Users ── */
async function UsersTab({ employees, viewerId }: { employees: Employee[]; viewerId: string }) {
  const { users, invites } = await getUsersAndInvites();
  return (
    <div className="grid xl:grid-cols-[1fr_400px] gap-6 items-start [&>*]:min-w-0">
      <Panel title={`Members (${users.length})`}>
        <ul className="divide-y divide-line">
          {users.map((u) => (
            <li key={u.id} className="py-3 flex items-center gap-3 flex-wrap">
              <Avatar name={u.full_name || u.email} size={40} />
              <div className="flex-1 min-w-[160px]"><div className="font-bold truncate">{u.full_name || u.email}{u.id === viewerId && " (you)"}</div><div className="text-sm text-ink-muted truncate">{displayLogin(u.email)}</div></div>
              <ActionForm action={A.saveUser} className="flex items-center gap-2 flex-wrap" submitLabel="Save" submitClass="btn-soft btn-sm">
                <input type="hidden" name="id" value={u.id} />
                <select name="role" defaultValue={u.role} className="input h-10 w-28" aria-label="Role"><option value="member">Member</option><option value="admin">Admin</option></select>
                <select name="employee_id" defaultValue={u.employee_id ?? ""} className="input h-10 w-44" aria-label="Linked employee">
                  <option value="">Not linked</option>{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}
                </select>
              </ActionForm>
              {u.id !== viewerId && <DeleteButton action={A.removeUser} fields={{ id: u.id }} confirmText={`Remove ${u.email}'s access?`} />}
            </li>
          ))}
        </ul>
      </Panel>
      <div className="flex flex-col gap-6">
        <Panel title="Invite teammates">
          <ActionForm action={A.createInvite} className="flex flex-col gap-4" submitLabel="Add invites" resetOnSuccess>
            <div><label className="label">E-mails</label><textarea name="emails" rows={3} className="input h-auto py-3" placeholder="one@company.mn, two@company.mn" required /></div>
            <div><label className="label">Role</label><select name="role" className="input"><option value="member">Member</option><option value="admin">Admin</option></select></div>
            <p className="text-sm text-ink-muted">Sign-up is turned off. To add a new person, use the &ldquo;add one more user&rdquo; part of <code>create-users.sql</code> in the Supabase SQL Editor.</p>
          </ActionForm>
        </Panel>
        <Panel title={`Pending invites (${invites.length})`}>
          {invites.length === 0 ? <p className="text-sm text-ink-muted">No pending invites.</p> : (
            <ul className="divide-y divide-line">
              {invites.map((i) => (
                <li key={i.email} className="py-2.5 flex items-center gap-3">
                  <div className="flex-1 min-w-0"><div className="font-semibold truncate">{i.email}</div><div className="text-xs text-ink-muted">{i.role}</div></div>
                  <DeleteButton action={A.deleteInvite} fields={{ email: i.email }} confirmText={`Cancel the invite for ${i.email}?`} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

/* ── Holidays ── */
async function HolidaysTab() {
  const holidays = await getHolidays();
  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start [&>*]:min-w-0">
      <Panel title={`Public holidays (${holidays.length})`}>
        <p className="text-sm text-ink-muted mb-4">If a birthday falls on a weekend or one of these days, greetings can also be sent on the working day before and the working day after.</p>
        <ul className="divide-y divide-line">
          {holidays.map((h) => (
            <li key={h.day} className="py-2.5 flex items-center gap-3">
              <span className="chip bg-butter w-28 justify-center">{formatDate(h.day, { weekday: "short", month: "short", day: "numeric" })}</span>
              <span className="flex-1 font-semibold">{h.name}</span>
              <DeleteButton action={A.deleteHoliday} fields={{ day: h.day }} confirmText={`Remove ${h.name} (${h.day})?`} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Add holiday">
        <ActionForm action={A.saveHoliday} className="flex flex-col gap-4" submitLabel="Add holiday" resetOnSuccess>
          <div><label className="label">Date</label><input name="day" type="date" min="2026-12-01" max="2028-01-31" className="input" required /></div>
          <div><label className="label">Name</label><input name="name" className="input" placeholder="e.g. Tsagaan Sar" required /></div>
        </ActionForm>
      </Panel>
    </div>
  );
}
