"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import AuthForm from "../components/AuthForm";
import Navbar from "../components/Navbar";
import { Button, Field, Input, Loading, Modal, Notice } from "../components/studio/ui";
import { api, dashboardPath, saveSession } from "../lib/api";
import { useAction, useUser } from "../lib/hooks";

function ForgotPassword({ initialEmail = "", onClose }) {
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState("");
  const { busy, error, run } = useAction();
  return (
    <Modal title="Reset your password" onClose={onClose}>
      {sent ? <div className="space-y-4"><Notice tone="good">{sent}</Notice><p className="text-sm text-slate-400">The link opens a page where you choose a new password. Check your spam folder if it does not arrive in a few minutes.</p><Button onClick={onClose}>Back to log in</Button></div> : (
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); run(async () => setSent((await api("/auth/forgot", { method: "POST", body: { email }, anonymous: true })).message)); }}>
          <Field label="Email address"><Input type="email" required autoComplete="email" value={email} onValue={setEmail} /></Field>
          <Notice>{error}</Notice>
          <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
    </Modal>
  );
}

function Account() {
  const user = useUser();
  const router = useRouter();
  const params = useSearchParams();
  const [register, setRegister] = useState(params.get("mode") === "signup");
  const [accountType, setAccountType] = useState(params.get("type") === "business" ? "business" : "creator");
  const [confirmation, setConfirmation] = useState("");
  const [forgot, setForgot] = useState(null);
  const { busy, error, run, setError } = useAction();
  const next = params.get("next");
  useEffect(() => {
    if (!user) return;
    // Only ever continue to a page on this site. The studio shell checks the role.
    router.replace(next && /^\/(?![/\\])/.test(next) ? next : dashboardPath(user.role));
  }, [user, next, router]);

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      const result = await api(register ? "/auth/register" : "/auth/login", { method: "POST", body: values, anonymous: true });
      if (result.confirmationRequired) {
        setRegister(false);
        setConfirmation("Almost there. Open the confirmation link we emailed you, then log in here.");
      } else saveSession(result);
    });
  }
  if (user) return <Loading label="Opening your studio…" />;
  return (
    <>
      <AuthForm key={String(register)} register={register} accountType={accountType} onAccountTypeChange={setAccountType} busy={busy} error={error} message={confirmation} onSubmit={submit} onForgot={(email) => setForgot({ email })} onToggle={() => { setRegister(!register); setError(""); setConfirmation(""); }} />
      {forgot && <ForgotPassword initialEmail={forgot.email} onClose={() => setForgot(null)} />}
    </>
  );
}
export default function AccountPage() {
  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6"><Suspense fallback={<Loading />}><Account /></Suspense></main>
    </div>
  );
}
