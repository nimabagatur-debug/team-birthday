"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "magic";

export function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const [sent, setSent] = useState(false);
  const router = useRouter();
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  const friendly = (msg: string) =>
    /database error saving new user|not been invited/i.test(msg) ? "This e-mail hasn't been invited yet. Ask an admin to add you." : msg;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const supabase = supabaseBrowser();
    const redirect = `${location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(safeNext); router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: redirect } });
        if (error) throw error;
        if (data.session) { router.replace(safeNext); router.refresh(); }
        else { setSent(true); toast.success("Check your inbox to confirm your e-mail."); }
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: true } });
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      setError(friendly((err as Error).message));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="card p-8 text-center flex flex-col items-center gap-3 animate-rise">
        <span className="grid place-items-center size-14 rounded-full bg-mint"><Mail className="size-6" /></span>
        <h2 className="text-xl font-extrabold">Check your e-mail</h2>
        <p className="text-ink-soft">We sent a link to <b>{email}</b>. Open it on this device to continue.</p>
        <button className="text-sm font-bold text-coral-dark mt-2" onClick={() => setSent(false)}>Use a different e-mail</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-7 flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-1 p-1 bg-sand rounded-full" role="tablist">
        {([["signin", "Sign in"], ["signup", "Create account"], ["magic", "E-mail link"]] as const).map(([m, l]) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setError(""); }}
            className={cn("h-10 rounded-full text-sm font-bold transition", mode === m ? "bg-white shadow-pin" : "text-ink-muted")}>{l}</button>
        ))}
      </div>
      {mode === "signup" && (
        <div><label className="label" htmlFor="name">Your name</label><input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></div>
      )}
      <div><label className="label" htmlFor="email">Work e-mail</label><input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
      {mode !== "magic" && (
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={mode === "signup" ? "new-password" : "current-password"} /></div>
      )}
      {error && <p className="text-sm font-semibold text-coral-dark bg-peach rounded-2xl px-4 py-3" role="alert">{error}</p>}
      <button disabled={busy} className="btn-coral w-full">
        {busy && <Loader2 className="size-4 animate-spin" />}
        {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send me a link"}
      </button>
      {mode === "signup" && <p className="text-xs text-ink-muted text-center">Only e-mails invited by an admin can join. The very first account becomes the admin.</p>}
    </form>
  );
}
