import { Sparkles } from "lucide-react";

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-4xl border-2 border-dashed border-line bg-white/60 px-6 py-14 text-center flex flex-col items-center gap-3">
      <span className="grid place-items-center size-14 rounded-full bg-butter"><Sparkles className="size-6" /></span>
      <h3 className="text-lg font-extrabold">{title}</h3>
      {text && <p className="text-ink-soft max-w-md">{text}</p>}
      {action}
    </div>
  );
}
