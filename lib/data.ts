import "server-only";
import { cache } from "react";
import { IS_DEMO, MEDIA_BUCKET } from "./config";
import { createClient } from "./supabase/server";
import * as demo from "./demo-data";
import type { Album, Department, Employee, Invite, Photo, UserRow, Viewer, Wish } from "./types";
import { DEFAULT_HOLIDAYS_2027, type Holiday } from "./holidays";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const isExternal = (v: string) => /^https?:\/\//.test(v);

/** Turns stored values (storage paths or external URLs) into displayable URLs, signing private files in one batch. */
async function resolveMedia(values: (string | null | undefined)[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const paths = Array.from(new Set(values.filter((v): v is string => !!v && !isExternal(v))));
  values.forEach((v) => v && isExternal(v) && out.set(v, v));
  if (paths.length) {
    const supabase = await createClient();
    const { data } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrls(paths, 60 * 60 * 6);
    data?.forEach((d) => d.signedUrl && d.path && out.set(d.path, d.signedUrl));
  }
  return out;
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (IS_DEMO) return demo.demoViewer;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const media = await resolveMedia([p?.avatar_url]);
  return {
    id: user.id,
    email: user.email ?? "",
    full_name: p?.full_name || user.email?.split("@")[0] || "Teammate",
    avatar: p?.avatar_url ? media.get(p.avatar_url) ?? null : null,
    role: p?.role ?? "member",
    employee_id: p?.employee_id ?? null,
  };
});

/** A person's own profile picture wins; the admin-set employee photo is the fallback. */
const ownAvatar = (r: Row): string | null => (r.profiles ?? []).find((p: Row) => p.avatar_url)?.avatar_url ?? null;
const employeeMedia = (r: Row | null | undefined) => (r ? [ownAvatar(r), r.photo_url] : []);

function mapEmployee(r: Row, media: Map<string, string>): Employee {
  const own = ownAvatar(r);
  return {
    id: r.id, full_name: r.full_name, job_title: r.job_title, email: r.email, bio: r.bio,
    birth_month: r.birth_month, birth_day: r.birth_day,
    photo: (own && media.get(own)) || (r.photo_url ? media.get(r.photo_url) ?? null : null), photo_path: r.photo_url ?? null,
    department: r.department ? { id: r.department.id, name: r.department.name, color: r.department.color } : null,
  };
}

const EMP_SELECT = "*, department:departments(id,name,color), profiles(avatar_url)";

export const getDepartments = cache(async (): Promise<Department[]> => {
  if (IS_DEMO) return demo.demoDepartments;
  const supabase = await createClient();
  const { data } = await supabase.from("departments").select("id,name,color").order("name");
  return (data ?? []) as Department[];
});

export const getEmployees = cache(async (): Promise<Employee[]> => {
  if (IS_DEMO) return demo.demoEmployees();
  const supabase = await createClient();
  const { data } = await supabase.from("employees").select(EMP_SELECT).order("full_name");
  const rows = data ?? [];
  const media = await resolveMedia(rows.flatMap((r: Row) => employeeMedia(r)));
  return rows.map((r: Row) => mapEmployee(r, media));
});

export async function getEmployee(id: string): Promise<Employee | null> {
  return (await getEmployees()).find((e) => e.id === id) ?? null;
}

export const getAlbums = cache(async (): Promise<Album[]> => {
  if (IS_DEMO) return demo.demoAlbums().sort((a, b) => b.celebration_date.localeCompare(a.celebration_date));
  const supabase = await createClient();
  const { data } = await supabase
    .from("albums")
    .select(`*, employee:employees(${EMP_SELECT}), photos:album_photos(count)`)
    .order("celebration_date", { ascending: false });
  const rows = data ?? [];
  const media = await resolveMedia(rows.flatMap((r: Row) => [r.cover_url, ...employeeMedia(r.employee)]));
  return rows.map((r: Row) => ({
    id: r.id, slug: r.slug, title: r.title, description: r.description, celebration_date: r.celebration_date,
    cover: r.cover_url ? media.get(r.cover_url) ?? null : null, cover_path: r.cover_url,
    photo_count: r.photos?.[0]?.count ?? 0, employee: mapEmployee(r.employee, media),
  }));
});

export async function getAlbum(slug: string) {
  const albums = await getAlbums();
  return albums.find((a) => a.slug === slug) ?? null;
}

async function mapPhotos(rows: Row[], viewerId: string | null): Promise<Photo[]> {
  const media = await resolveMedia(rows.map((r) => r.src));
  return rows
    .map((r) => ({
      id: r.id, album_id: r.album_id, src: media.get(r.src) ?? "", path: isExternal(r.src) ? null : r.src,
      caption: r.caption, width: r.width, height: r.height, uploaded_by: r.uploaded_by,
      uploader_name: r.uploader?.full_name ?? null, created_at: r.created_at,
      likes: r.reactions?.length ?? 0, liked: !!r.reactions?.some((x: Row) => x.user_id === viewerId),
      album_title: r.album?.title, album_slug: r.album?.slug,
    }))
    .filter((p) => p.src);
}

const PHOTO_SELECT = "*, uploader:profiles(full_name), reactions:photo_reactions(user_id), album:albums(title,slug)";

export async function getAlbumPhotos(albumId: string): Promise<Photo[]> {
  if (IS_DEMO) return demo.demoPhotos(albumId);
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data } = await supabase.from("album_photos").select(PHOTO_SELECT).eq("album_id", albumId).order("created_at");
  return mapPhotos(data ?? [], viewer?.id ?? null);
}

export async function getRecentPhotos(limit = 40): Promise<Photo[]> {
  if (IS_DEMO) return demo.demoPhotos().slice(0, limit);
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data } = await supabase.from("album_photos").select(PHOTO_SELECT).order("created_at", { ascending: false }).limit(limit);
  return mapPhotos(data ?? [], viewer?.id ?? null);
}

export async function getWishes(employeeId: string, year: number): Promise<Wish[]> {
  if (IS_DEMO) return demo.demoWishes(employeeId, year);
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data } = await supabase
    .from("birthday_wishes")
    .select("*, author:profiles(full_name,avatar_url), reactions:wish_reactions(emoji,user_id)")
    .eq("employee_id", employeeId).eq("year", year)
    .order("created_at", { ascending: true });
  const rows = data ?? [];
  const media = await resolveMedia(rows.map((r: Row) => r.author?.avatar_url));
  return rows.map((r: Row) => {
    const counts = new Map<string, { count: number; mine: boolean }>();
    (r.reactions ?? []).forEach((x: Row) => {
      const c = counts.get(x.emoji) ?? { count: 0, mine: false };
      c.count++; if (x.user_id === viewer?.id) c.mine = true;
      counts.set(x.emoji, c);
    });
    return {
      id: r.id, employee_id: r.employee_id, year: r.year, message: r.message, handwritten: r.handwritten,
      created_at: r.created_at, author_id: r.author_id,
      author_name: r.author?.full_name || r.author_name || "A teammate",
      author_avatar: r.author?.avatar_url ? media.get(r.author.avatar_url) ?? null : null,
      reactions: Array.from(counts, ([emoji, v]) => ({ emoji, ...v })),
    };
  });
}

export async function getStats() {
  if (IS_DEMO) return { people: demo.demoEmployees().length, albums: demo.demoAlbums().length, photos: demo.demoPhotos().length, wishes: 0 };
  const supabase = await createClient();
  const count = async (t: string) => (await supabase.from(t).select("*", { count: "exact", head: true })).count ?? 0;
  const [people, albums, photos, wishes] = await Promise.all(["employees", "albums", "album_photos", "birthday_wishes"].map(count));
  return { people, albums, photos, wishes };
}

export async function getAllWishesForAdmin(): Promise<(Wish & { employee_name: string })[]> {
  if (IS_DEMO) {
    const emps = demo.demoEmployees();
    return emps.flatMap((e) => demo.demoWishes(e.id, new Date().getFullYear()).map((w) => ({ ...w, employee_name: e.full_name })));
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("birthday_wishes").select("*, author:profiles(full_name), employee:employees(full_name)")
    .order("created_at", { ascending: false }).limit(200);
  return (data ?? []).map((r: Row) => ({
    id: r.id, employee_id: r.employee_id, year: r.year, message: r.message, handwritten: r.handwritten, created_at: r.created_at,
    author_id: r.author_id, author_name: r.author?.full_name || r.author_name || "A teammate", author_avatar: null, reactions: [],
    employee_name: r.employee?.full_name ?? "",
  }));
}

export async function getUsersAndInvites(): Promise<{ users: UserRow[]; invites: Invite[] }> {
  if (IS_DEMO) return { users: demo.demoUsers, invites: demo.demoInvites };
  const supabase = await createClient();
  const [{ data: users }, { data: invites }] = await Promise.all([
    supabase.from("profiles").select("id,email,full_name,role,employee_id,created_at").order("created_at"),
    supabase.from("invites").select("email,role,created_at").order("created_at", { ascending: false }),
  ]);
  return { users: (users ?? []) as UserRow[], invites: (invites ?? []) as Invite[] };
}

export const getHolidays = cache(async (): Promise<Holiday[]> => {
  if (IS_DEMO) return DEFAULT_HOLIDAYS_2027;
  const supabase = await createClient();
  const { data } = await supabase.from("holidays").select("day,name").order("day");
  return (data ?? []) as Holiday[];
});

export async function getHolidaySet() {
  return new Set((await getHolidays()).map((h) => h.day));
}
