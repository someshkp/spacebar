"use client";
import { useState, useSyncExternalStore } from "react";
import Navbar from "../components/Navbar";
import PasswordInput from "../components/PasswordInput";
import { Button, ButtonLink, Card, Field, inputClass, Notice } from "../components/studio/ui";
import { api } from "../lib/api";
import { useAction } from "../lib/hooks";
import { toast } from "../lib/toast";

const noChange = () => () => {};
export default function ResetPassword() {
  // Supabase puts the one-time token in the URL fragment, which never reaches a server log.
  const hash = useSyncExternalStore(noChange, () => window.location.hash, () => "");
  const params = new URLSearchParams(hash.slice(1));
  const token = params.get("access_token");
  // An expired or already used link comes back as #error=…&error_description=…
  const linkProblem = params.get("error_description")?.replaceAll("+", " ");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [done, setDone] = useState("");
  const { busy, error, run } = useAction();

  function submit(event) {
    event.preventDefault();
    if (password.length < 8 || password.length > 128 || !password.trim()) return toast.error("Use 8–128 characters. Spaces alone are not allowed.");
    if (password !== confirmation) return toast.error("Passwords do not match.");
    run(async () => setDone((await api("/auth/reset", { method: "POST", body: { token, password }, anonymous: true })).message));
  }

  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 pb-16 pt-32">
        <h1 className="mb-2 text-2xl font-bold">Choose a new password</h1>
        <p className="mb-6 text-sm text-slate-400">You will use it the next time you log in.</p>
        <Card>
          {done ? <div className="space-y-4"><Notice tone="good">{done}</Notice><ButtonLink href="/account">Log in</ButtonLink></div>
            : !token ? <div className="space-y-4"><Notice tone="warn">{linkProblem ? `${linkProblem}.` : "This reset link is incomplete or has expired."} Ask for a new one from the login page.</Notice><ButtonLink href="/account">Back to log in</ButtonLink></div>
            : (
              <form noValidate className="space-y-4" onSubmit={submit}>
                <Field label="New password" hint="8–128 characters"><PasswordInput className={inputClass} required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
                <Field label="Confirm new password"><PasswordInput className={inputClass} required autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></Field>
                <Notice>{error}</Notice>
                <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</Button>
              </form>
            )}
        </Card>
      </main>
    </div>
  );
}
