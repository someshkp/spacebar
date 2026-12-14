"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import { useAction } from "../../lib/hooks";
import { Badge, Button, Field, Input, Notice } from "./ui";

export default function PhoneVerify({ phone, verified, required, onChange }) {
  const [number, setNumber] = useState(phone || "");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(null);
  const [editing, setEditing] = useState(!phone);
  const { busy, error, run } = useAction();
  if (!editing)
    return (
      <div>
        <p className="mb-1.5 text-sm font-medium text-white/90">Phone number</p>
        <div className="flex flex-wrap items-center gap-3 text-sm"><span className="tabular-nums">{phone}</span><Badge tone={verified ? "good" : "warn"}>{verified ? "Verified" : "Not verified"}</Badge><Button small variant="quiet" onClick={() => { setEditing(true); setSent(null); }}>{verified || !required ? "Change" : "Verify"}</Button></div>
      </div>
    );
  const send = () => run(async () => {
    const result = await api("/phone/send", { method: "POST", body: { phone: number } });
    if (result.sent) return setSent(result);
    await onChange();
    setEditing(false);
  });
  const verify = () => run(async () => {
    await api("/phone/verify", { method: "POST", body: { code } });
    await onChange();
    setEditing(false);
  });
  return (
    <div className="space-y-3">
      <Field label="Phone number" required hint="Private. Only you and Spacebar can see it.">
        <span className="flex gap-2"><Input type="tel" autoComplete="tel" placeholder="98765 43210" value={number} onValue={setNumber} /><Button variant="secondary" className="shrink-0" disabled={busy || !number} onClick={send}>{required ? (sent ? "Resend" : "Send code") : "Save number"}</Button></span>
      </Field>
      {sent && <Field label={`Code sent to ${sent.phone}`} hint={sent.localCode ? `Local mode: no SMS is sent. Your code is ${sent.localCode}.` : "It expires in 10 minutes."}>
        <span className="flex gap-2"><Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onValue={setCode} /><Button className="shrink-0" disabled={busy || code.length !== 6} onClick={verify}>Verify</Button></span>
      </Field>}
      <Notice>{error}</Notice>
    </div>
  );
}
