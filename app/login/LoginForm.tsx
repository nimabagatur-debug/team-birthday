"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { toLoginEmail } from "@/lib/config";

export function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const router = useRouter();
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: toLoginEmail(username), password });
    if (error) {
      setError(/invalid login credentials/i.test(error.message) ? "Wrong username or password." : error.message);
      setBusy(false);
      return;
    }
    router.replace(safeNext);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-7 flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="username">Username</label>
        <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} required
          autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="e.g. davaasuren" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </div>
      {error && <p className="text-sm font-semibold text-coral-dark bg-peach rounded-2xl px-4 py-3" role="alert">{error}</p>}
      <button disabled={busy} className="btn-coral w-full">{busy && <Loader2 className="size-4 animate-spin" />}Sign in</button>
      <p className="text-xs text-ink-muted text-center">Forgot your password? Ask the album admin to reset it.</p>
    </form>
  );
}
