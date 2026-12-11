import "server-only";
import { IS_DEMO } from "./config";
import { getViewer } from "./data";
import { createClient } from "./supabase/server";
import type { ActionResult, Viewer } from "./types";

export const DEMO_RESULT: ActionResult = { ok: true, demo: true, message: "Demo mode — connect Supabase to save changes." };

/** Returns a Supabase client plus the signed-in viewer, or an error result. */
type Ctx = { viewer: Viewer; supabase: Awaited<ReturnType<typeof createClient>> };
type Denied = { error: ActionResult };

export async function requireMember(): Promise<Ctx | Denied> {
  const viewer = await getViewer();
  if (!viewer) return { error: { ok: false, error: "Please sign in again." } };
  return { viewer, supabase: await createClient() };
}

export async function requireAdmin(): Promise<Ctx | Denied> {
  const r = await requireMember();
  if ("error" in r) return r;
  if (r.viewer.role !== "admin") return { error: { ok: false, error: "Admins only." } };
  return r;
}

export { IS_DEMO };
