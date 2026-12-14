"use client";
import { useState, useSyncExternalStore } from "react";
import Navbar from "../components/Navbar";
import { Button, ButtonLink, Card, Field, Input, Notice } from "../components/studio/ui";
import { api } from "../lib/api";
import { useAction } from "../lib/hooks";

const noChange = () => () => {};
export default function ResetPassword() {
  // Supabase puts the one-time token in the URL fragment, which never reaches a server log.
  const hash = useSyncExternalStore(noChange, () => window.location.hash, () => "");
  const token = new URLSearchParams(hash.slice(1)).get("access_token");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState("");
  const { busy, error, run } = useAction();
  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 pb-16 pt-32">
        <h1 className="mb-6 text-2xl font-bold">Choose a new password</h1>
        <Card>
          {done ? <div className="space-y-4"><Notice tone="good">{done}</Notice><ButtonLink href="/account">Log in</ButtonLink></div>
            : !token ? <div className="space-y-4"><Notice tone="warn">This reset link is incomplete or has expired.</Notice><ButtonLink href="/account">Request a new link</ButtonLink></div>
            : (
              <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); run(async () => setDone((await api("/auth/reset", { method: "POST", body: { token, password }, anonymous: true })).message)); }}>
                <Field label="New password" hint="8–128 characters"><Input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onValue={setPassword} /></Field>
                <Notice>{error}</Notice>
                <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</Button>
              </form>
            )}
        </Card>
      </main>
    </div>
  );
}
