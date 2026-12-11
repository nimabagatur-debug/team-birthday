"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/types";

/** Form that runs a server action, shows a toast and refreshes the page. */
export function ActionForm({ action, children, className, submitLabel, submitClass = "btn-coral btn-sm self-start", confirmText, resetOnSuccess, onDone }: {
  action: (f: FormData) => Promise<ActionResult>; children?: React.ReactNode; className?: string; submitLabel?: React.ReactNode;
  submitClass?: string; confirmText?: string; resetOnSuccess?: boolean; onDone?: () => void;
}) {
  const [pending, start] = useTransition();
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (confirmText && !confirm(confirmText)) return;
      const fd = new FormData(e.currentTarget);
      start(async () => {
        const r = await action(fd);
        if (!r.ok) return void toast.error(r.error);
        if (r.demo) toast(r.message); else toast.success(r.message ?? "Saved");
        if (resetOnSuccess && !r.demo) ref.current?.reset();
        onDone?.();
        router.refresh();
      });
    }}>
      {children}
      {submitLabel && (
        <button disabled={pending} className={submitClass}>{pending && <Loader2 className="size-4 animate-spin" />}{submitLabel}</button>
      )}
    </form>
  );
}
