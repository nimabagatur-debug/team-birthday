"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Feather, Loader2, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "./Avatar";
import { celebrate } from "./Confetti";
import { addWish, deleteWish, toggleWishReaction } from "@/app/actions";
import { WISH_EMOJIS } from "@/lib/config";
import { relativeTime } from "@/lib/dates";
import { cn, firstName } from "@/lib/utils";
import type { Viewer, Wish } from "@/lib/types";

const CARD_TINTS = ["bg-white", "bg-peach", "bg-butter", "bg-mint", "bg-white", "bg-[#E9E3FA]"];

export function WishesWall({ wishes: initial, employeeId, employeeName, year, albumId, viewer, canWrite = true, closedNote, reactionsOpen = true }: {
  wishes: Wish[]; employeeId: string; employeeName: string; year: number; albumId?: string | null; viewer: Viewer; canWrite?: boolean; closedNote?: string; reactionsOpen?: boolean;
}) {
  const interactive = reactionsOpen;
  const [wishes, setWishes] = useState(initial);
  const [message, setMessage] = useState("");
  const [handwritten, setHandwritten] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  useEffect(() => setWishes(initial), [initial]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    start(async () => {
      const r = await addWish({ employeeId, year, albumId, message: text, handwritten });
      if (!r.ok) return void toast.error(r.error);
      celebrate({ x: 0.5, y: 0.7 });
      setWishes((w) => [...w, {
        id: `local-${Date.now()}`, employee_id: employeeId, year, message: text, handwritten, created_at: new Date().toISOString(),
        author_id: viewer.id, author_name: viewer.full_name, author_avatar: viewer.avatar, reactions: [],
      }]);
      setMessage(""); setHandwritten(false);
      r.demo ? toast(r.message) : toast.success(r.message ?? "Wish posted");
      if (!r.demo) router.refresh();
    });
  }

  async function react(w: Wish, emoji: string) {
    const existing = w.reactions.find((r) => r.emoji === emoji);
    const on = !existing?.mine;
    setWishes((all) => all.map((x) => x.id !== w.id ? x : {
      ...x,
      reactions: existing
        ? x.reactions.map((r) => r.emoji === emoji ? { ...r, mine: on, count: r.count + (on ? 1 : -1) } : r).filter((r) => r.count > 0)
        : [...x.reactions, { emoji, count: 1, mine: true }],
    }));
    if (w.id.startsWith("local-")) return;
    const r = await toggleWishReaction(w.id, emoji, on);
    if (!r.ok) toast.error(r.error);
  }

  async function remove(w: Wish) {
    if (!confirm("Delete your wish?")) return;
    const r = await deleteWish(w.id);
    if (!r.ok) return void toast.error(r.error);
    if (r.demo) return void toast(r.message);
    setWishes((all) => all.filter((x) => x.id !== w.id));
    toast.success(r.message);
  }

  return (
    <section id="wishes" className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="h-section">Birthday wishes</h2>
          <p className="text-ink-soft mt-1">{wishes.length ? `${wishes.length} message${wishes.length > 1 ? "s" : ""} for ${firstName(employeeName)}` : `Be the first to wish ${firstName(employeeName)} a happy birthday.`}</p>
        </div>
      </div>

      {closedNote && (
        <p className="rounded-3xl bg-sand px-5 py-4 font-semibold text-ink-soft">{closedNote}</p>
      )}

      {canWrite && !closedNote && (
        <form onSubmit={submit} className="card p-4 sm:p-5 flex gap-3 sm:gap-4 items-start">
          <Avatar name={viewer.full_name} src={viewer.avatar} size={44} className="hidden sm:grid" />
          <div className="flex-1 flex flex-col gap-3">
            <label htmlFor="wish" className="sr-only">Your birthday wish</label>
            <textarea id="wish" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} rows={3}
              placeholder={`Write something warm for ${firstName(employeeName)}…`}
              className={cn("w-full resize-none rounded-2xl bg-cream border border-line p-4 outline-none focus:border-coral focus:ring-4 focus:ring-coral/15 transition",
                handwritten ? "font-hand text-2xl leading-snug" : "text-[15px]")} />
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer select-none">
                <input type="checkbox" checked={handwritten} onChange={(e) => setHandwritten(e.target.checked)} className="size-4 accent-[#E8604C]" />
                <Feather className="size-4" /> Handwritten style
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-ink-muted tabular-nums">{message.length}/1000</span>
                <button disabled={pending || !message.trim()} className="btn-coral btn-sm">
                  {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send wish
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {wishes.length > 0 && (
        <div className="columns-1 md:columns-2 xl:columns-3 gap-5">
          {wishes.map((w, i) => (
            <article key={w.id} className={cn("break-inside-avoid mb-5 rounded-4xl p-5 sm:p-6 shadow-pin animate-rise", CARD_TINTS[i % CARD_TINTS.length])} style={{ animationDelay: `${(i % 9) * 50}ms` }}>
              <p className={cn(w.handwritten ? "font-hand text-[26px] leading-[1.2]" : "text-[16px] leading-relaxed")}>{w.message}</p>
              <div className="mt-4 flex items-center gap-3">
                <Avatar name={w.author_name} src={w.author_avatar} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{w.author_name}</div>
                  <div className="text-xs text-ink-muted">{relativeTime(w.created_at)}</div>
                </div>
                {((canWrite && w.author_id === viewer.id) || viewer.role === "admin") && !w.id.startsWith("local-") && (
                  <button onClick={() => remove(w)} className="grid place-items-center size-9 rounded-full hover:bg-black/5" aria-label="Delete wish"><Trash2 className="size-4 text-ink-muted" /></button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {WISH_EMOJIS.map((emoji) => {
                  const r = w.reactions.find((x) => x.emoji === emoji);
                  return (
                    <button key={emoji} onClick={() => react(w, emoji)} disabled={!interactive} aria-pressed={!!r?.mine} aria-label={`React ${emoji}`}
                      className={cn("h-8 rounded-full px-2.5 text-sm font-bold transition border",
                        r?.mine ? "bg-coral/20 border-coral" : r ? "bg-white/70 border-transparent" : "bg-transparent border-transparent opacity-50 hover:opacity-100 hover:bg-white/70", !interactive && "pointer-events-none")}>
                      {emoji}{r ? <span className="ml-1 tabular-nums">{r.count}</span> : null}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
