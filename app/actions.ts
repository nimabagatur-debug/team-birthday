"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MEDIA_BUCKET, WISH_EMOJIS } from "@/lib/config";
import { DEMO_RESULT, IS_DEMO, requireMember } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import { ALBUM_YEAR, phaseOf } from "@/lib/season";
import { getEmployee, getHolidaySet } from "@/lib/data";
import { wishStatus } from "@/lib/holidays";

async function wishClosed(employeeId: string): Promise<ActionResult | null> {
  const e = await getEmployee(employeeId);
  if (!e) return { ok: false, error: "Unknown person" };
  const s = wishStatus(e, await getHolidaySet());
  return s.open ? null : { ok: false, error: s.message };
}

/** Members can only add, react or remove things during the album year. */
function closed(): ActionResult | null {
  const p = phaseOf();
  if (p === "before") return { ok: false, error: `The album opens on January 1, ${ALBUM_YEAR}.` };
  if (p === "closed") return { ok: false, error: `The ${ALBUM_YEAR} album is complete and view-only.` };
  return null;
}

const fail = (error: string): ActionResult => ({ ok: false, error });
const UUID = /^[0-9a-f-]{36}$/i;

export async function addWish(input: { employeeId: string; year: number; albumId?: string | null; message: string; handwritten: boolean }): Promise<ActionResult> {
  const message = input.message.trim();
  if (!message) return fail("Write a few words first.");
  if (message.length > 1000) return fail("Please keep wishes under 1000 characters.");
  if (input.year !== ALBUM_YEAR) return fail(`Wishes are only for ${ALBUM_YEAR} birthdays.`);
  const c = closed(); if (c) return c;
  const w = await wishClosed(input.employeeId); if (w) return w;
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  const { error } = await r.supabase.from("birthday_wishes").insert({
    employee_id: input.employeeId, year: input.year, album_id: input.albumId ?? null,
    author_id: r.viewer.id, message, handwritten: !!input.handwritten,
  });
  if (error) return fail(error.message);
  revalidatePath("/", "layout");
  return { ok: true, message: "Your wish was posted 🎉" };
}

export async function deleteWish(id: string): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  if (r.viewer.role !== "admin") {
    const c = closed(); if (c) return c;
    const { data: wish } = await r.supabase.from("birthday_wishes").select("employee_id").eq("id", id).maybeSingle();
    if (wish) { const w = await wishClosed(wish.employee_id); if (w) return { ok: false, error: "Wishes can only be removed on the days they can be sent." }; }
  }
  const { error } = await r.supabase.from("birthday_wishes").delete().eq("id", id);
  if (error) return fail(error.message);
  revalidatePath("/", "layout");
  return { ok: true, message: "Wish removed" };
}

export async function toggleWishReaction(wishId: string, emoji: string, on: boolean): Promise<ActionResult> {
  if (!(WISH_EMOJIS as readonly string[]).includes(emoji)) return fail("Unknown reaction");
  const c = closed(); if (c) return c;
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  const q = r.supabase.from("wish_reactions");
  const { error } = on
    ? await q.upsert({ wish_id: wishId, user_id: r.viewer.id, emoji })
    : await q.delete().match({ wish_id: wishId, user_id: r.viewer.id, emoji });
  return error ? fail(error.message) : { ok: true };
}

export async function togglePhotoLike(photoId: string, on: boolean): Promise<ActionResult> {
  const c = closed(); if (c) return c;
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  const q = r.supabase.from("photo_reactions");
  const { error } = on
    ? await q.upsert({ photo_id: photoId, user_id: r.viewer.id, reaction: "like" })
    : await q.delete().match({ photo_id: photoId, user_id: r.viewer.id, reaction: "like" });
  return error ? fail(error.message) : { ok: true };
}

/** Called after the browser uploaded files straight to private storage. */
export async function registerPhotos(albumId: string, items: { path: string; width: number | null; height: number | null }[]): Promise<ActionResult> {
  const c = closed(); if (c) return c;
  if (IS_DEMO) return DEMO_RESULT;
  if (!UUID.test(albumId)) return fail("Unknown album");
  const r = await requireMember();
  if ("error" in r) return r.error;
  const prefix = `photos/${albumId}/${r.viewer.id}/`;
  const rows = items
    .filter((i) => i.path.startsWith(prefix) && !i.path.includes(".."))
    .map((i) => ({ album_id: albumId, src: i.path, width: i.width, height: i.height, uploaded_by: r.viewer.id }));
  if (!rows.length) return fail("Nothing to save");
  const { error } = await r.supabase.from("album_photos").insert(rows);
  if (error) return fail(error.message);
  revalidatePath("/", "layout");
  return { ok: true, message: `${rows.length} photo${rows.length > 1 ? "s" : ""} added` };
}

export async function deletePhoto(photoId: string): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  if (r.viewer.role !== "admin") { const c = closed(); if (c) return c; }
  const { data: photo } = await r.supabase.from("album_photos").select("src").eq("id", photoId).maybeSingle();
  const { error, count } = await r.supabase.from("album_photos").delete({ count: "exact" }).eq("id", photoId);
  if (error) return fail(error.message);
  if (!count) return fail("You can only delete photos you uploaded.");
  if (photo?.src && !/^https?:/.test(photo.src)) await r.supabase.storage.from(MEDIA_BUCKET).remove([photo.src]);
  revalidatePath("/", "layout");
  return { ok: true, message: "Photo deleted" };
}

export async function updateAccount(form: FormData): Promise<ActionResult> {
  if (IS_DEMO) return DEMO_RESULT;
  const r = await requireMember();
  if ("error" in r) return r.error;
  const full_name = String(form.get("full_name") ?? "").trim().slice(0, 100);
  const update: Record<string, string> = {};
  if (full_name) update.full_name = full_name;
  const avatar = String(form.get("avatar_path") ?? "");
  if (avatar) {
    if (!avatar.startsWith(`avatars/${r.viewer.id}/`) || avatar.includes("..")) return fail("Invalid photo");
    update.avatar_url = avatar;
  }
  const { error } = await r.supabase.from("profiles").update(update).eq("id", r.viewer.id);
  if (error) return fail(error.message);
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated" };
}

export async function signOut() {
  if (!IS_DEMO) {
    const r = await requireMember();
    if (!("error" in r)) await r.supabase.auth.signOut();
  }
  redirect("/login");
}
