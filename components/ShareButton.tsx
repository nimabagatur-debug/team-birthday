"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButton({ title, className = "btn-soft" }: { title: string; className?: string }) {
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied — only teammates who are signed in can open it.");
    } catch { /* cancelled */ }
  }
  return <button onClick={share} className={className}><Share2 className="size-4" /> Share album</button>;
}
