"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { IS_DEMO } from "@/lib/config";
import { supabaseBrowser } from "@/lib/supabase/client";

export function ChangePassword() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return void toast.error("Use at least 8 characters.");
    if (pw !== pw2) return void toast.error("The two passwords don't match.");
    if (IS_DEMO) return void toast("Demo mode — connect Supabase to change passwords.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return void toast.error(error.message);
    setPw(""); setPw2("");
    toast.success("Password changed");
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8 flex flex-col gap-5 mt-6">
      <h2 className="text-lg font-extrabold">Change password</h2>
      <div><label className="label" htmlFor="pw">New password</label><input id="pw" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={8} required /></div>
      <div><label className="label" htmlFor="pw2">Repeat new password</label><input id="pw2" type="password" className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" minLength={8} required /></div>
      <button disabled={busy} className="btn-ink btn-sm self-start">{busy && <Loader2 className="size-4 animate-spin" />}Change password</button>
    </form>
  );
}
