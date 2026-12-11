"use server";

import { revalidatePath } from "next/cache";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_MB, MEDIA_BUCKET } from "@/lib/config";
import { DEMO_RESULT, IS_DEMO, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import type { ActionResult } from "@/lib/types";
import { ALBUM_YEAR, inAlbumYear } from "@/lib/season";

const fail = (error: string): ActionResult => ({ ok: false, error });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = (message: string): ActionResult => { revalidatePath("/", "layout"); return { ok: true, message }; };

type Admin = Exclude<Awaited<ReturnType<typeof requireAdmin>>, { error: ActionResult }>;

async function uploadImage(r: Admin, file: FormDataEntryValue | null, folder: string): Promise<string | null | ActionResult> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return fail("Use a JPG, PNG, WebP or GIF image.");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return fail(`Images must be under ${MAX_UPLOAD_MB} MB.`);
  const path = `${folder}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const { error } = await r.supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type });
  return error ? fail(error.message) : path;
}
const isFail = (v: unknown): v is ActionResult => typeof v === "object" && v !== null && "ok" in v;

/* ── Departments ── */
export async function saveDepartment(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id"); const name = str(f, "name"); const color = str(f, "color") || "#FFE3D8";
  if (!name) return fail("Name is required.");
  const { error } = id
    ? await r.supabase.from("departments").update({ name, color }).eq("id", id)
    : await r.supabase.from("departments").insert({ name, color });
  return error ? fail(error.message) : done(id ? "Department updated" : "Department added");
}
export async function deleteDepartment(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const { error } = await r.supabase.from("departments").delete().eq("id", str(f, "id"));
  return error ? fail(error.message) : done("Department deleted");
}

/* ── Employees ── */
export async function saveEmployee(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id");
  const [, m, d] = str(f, "birthday").split("-").map(Number); // yyyy-mm-dd from <input type=date>
  if (!str(f, "full_name")) return fail("Full name is required.");
  if (!m || !d) return fail("Birthday is required.");
  const row: Record<string, unknown> = {
    full_name: str(f, "full_name"), job_title: str(f, "job_title") || null, email: str(f, "email").toLowerCase() || null,
    bio: str(f, "bio") || null, department_id: str(f, "department_id") || null, birth_month: m, birth_day: d,
  };
  const photo = await uploadImage(r, f.get("photo"), "people");
  if (isFail(photo)) return photo;
  if (photo) row.photo_url = photo;
  if (f.get("remove_photo") === "on") row.photo_url = null;
  const { error } = id ? await r.supabase.from("employees").update(row).eq("id", id) : await r.supabase.from("employees").insert(row);
  return error ? fail(error.message) : done(id ? "Employee updated" : "Employee added");
}
export async function deleteEmployee(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const { error } = await r.supabase.from("employees").delete().eq("id", str(f, "id"));
  return error ? fail(error.message) : done("Employee deleted");
}

/* ── Albums ── */
export async function saveAlbum(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id"); const title = str(f, "title");
  if (!title || !str(f, "employee_id") || !str(f, "celebration_date")) return fail("Title, person and date are required.");
  if (!inAlbumYear(str(f, "celebration_date"))) return fail(`The celebration date must be in ${ALBUM_YEAR}.`);
  const row: Record<string, unknown> = {
    title, employee_id: str(f, "employee_id"), celebration_date: str(f, "celebration_date"), description: str(f, "description") || null,
  };
  const cover = await uploadImage(r, f.get("cover"), "covers");
  if (isFail(cover)) return cover;
  if (cover) row.cover_url = cover;
  if (!id) {
    row.slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`;
    row.created_by = r.viewer.id;
  }
  const { error } = id ? await r.supabase.from("albums").update(row).eq("id", id) : await r.supabase.from("albums").insert(row);
  return error ? fail(error.message) : done(id ? "Album updated" : "Album created");
}
export async function deleteAlbum(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id");
  const { data: photos } = await r.supabase.from("album_photos").select("src").eq("album_id", id);
  const paths = (photos ?? []).map((p) => p.src as string).filter((s) => !/^https?:/.test(s));
  const { error } = await r.supabase.from("albums").delete().eq("id", id);
  if (error) return fail(error.message);
  if (paths.length) await r.supabase.storage.from(MEDIA_BUCKET).remove(paths);
  return done("Album deleted");
}
export async function setAlbumCover(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const { error } = await r.supabase.from("albums").update({ cover_url: str(f, "src") }).eq("id", str(f, "album_id"));
  return error ? fail(error.message) : done("Cover updated");
}

/* ── Photos & wishes moderation ── */
export async function adminDeletePhoto(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id");
  const { data } = await r.supabase.from("album_photos").select("src").eq("id", id).maybeSingle();
  const { error } = await r.supabase.from("album_photos").delete().eq("id", id);
  if (error) return fail(error.message);
  if (data?.src && !/^https?:/.test(data.src)) await r.supabase.storage.from(MEDIA_BUCKET).remove([data.src]);
  return done("Photo deleted");
}
export async function adminDeleteWish(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const { error } = await r.supabase.from("birthday_wishes").delete().eq("id", str(f, "id"));
  return error ? fail(error.message) : done("Wish deleted");
}

/* ── Users & permissions ── */
export async function saveUser(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id"); const role = str(f, "role");
  if (id === r.viewer.id && role !== "admin") return fail("You can't remove your own admin role.");
  if (role !== "admin" && role !== "member") return fail("Unknown role");
  const { error } = await r.supabase.from("profiles").update({ role, employee_id: str(f, "employee_id") || null }).eq("id", id);
  return error ? fail(error.message) : done("User updated");
}
export async function removeUser(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const id = str(f, "id");
  if (id === r.viewer.id) return fail("You can't remove yourself.");
  // Removing the profile revokes access (all reads require a profile). Delete the login itself in Supabase → Authentication.
  const { error } = await r.supabase.from("profiles").delete().eq("id", id);
  return error ? fail(error.message) : done("Access removed");
}
export async function createInvite(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const emails = str(f, "emails").split(/[\s,;]+/).map((e) => e.toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  const role = str(f, "role") === "admin" ? "admin" : "member";
  if (!emails.length) return fail("Enter at least one valid e-mail.");
  const { error } = await r.supabase.from("invites").upsert(emails.map((email) => ({ email, role, invited_by: r.viewer.id })));
  return error ? fail(error.message) : done(`${emails.length} invite${emails.length > 1 ? "s" : ""} added — they can now create an account`);
}
export async function deleteInvite(f: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireAdmin(); if ("error" in r) return r.error;
  const { error } = await r.supabase.from("invites").delete().eq("email", str(f, "email"));
  return error ? fail(error.message) : done("Invite removed");
}
