"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Brief, { deliverableText } from "../../../../components/studio/Brief";
import { Avatar, Badge, Button, ButtonLink, Card, Empty, Field, Loading, Modal, Notice, PageHeader, Textarea, day, money } from "../../../../components/studio/ui";
import { api } from "../../../../lib/api";
import { useAction, useApi, useLive } from "../../../../lib/hooks";

function Invitation({ item, reload }) {
  const router = useRouter();
  const [brief, setBrief] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const { busy, error, run } = useAction();
  const c = item.campaign;
  const respond = (accept) => run(async () => {
    const result = await api(`/invitations/${item.id}/respond`, { method: "POST", body: { accept, reason } });
    if (accept) return router.push(`/collaborations/${result.collaborationId}`);
    setDeclining(false);
    await reload();
  });
  return (
    <Card>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={c.brand.name} />
        <div className="min-w-0 flex-1 basis-56"><h2 className="font-semibold [overflow-wrap:anywhere]">{c.title}</h2><p className="text-sm text-white/60">{c.brand.name} · {deliverableText(c.deliverables)} · due {day(c.deadline)}</p></div>
        <Badge status={item.status} />
      </div>
      {item.message && <p className="mt-4 whitespace-pre-line rounded-xl bg-white/5 p-4 text-sm leading-6 [overflow-wrap:anywhere]">{item.message}</p>}
      <p className="mt-4 text-sm">{item.offeredAmount ? <>Offer: <strong>{money(item.offeredAmount)}</strong></> : "The brand would like your quotation."}</p>
      {!declining && <Notice>{error}</Notice>}
      <div className="mt-4 flex flex-wrap gap-2">
        {item.status === "pending" && <><Button disabled={busy} onClick={() => respond(true)}>Accept and open workspace</Button><Button variant="secondary" disabled={busy} onClick={() => setDeclining(true)}>Decline</Button></>}
        {item.collaborationId && <ButtonLink href={`/collaborations/${item.collaborationId}`}>Open workspace</ButtonLink>}
        <Button variant="quiet" onClick={() => setBrief(true)}>View full brief</Button>
      </div>
      {item.status === "pending" && <p className="mt-3 text-xs text-white/55">Accepting opens a chat with the brand. You agree the price and deliverables there before any work starts.</p>}
      {brief && <Modal wide title={c.title} onClose={() => setBrief(false)}><Brief campaign={c} /></Modal>}
      {declining && <Modal title="Decline this invitation?" onClose={() => setDeclining(false)}><div className="space-y-4"><Field label="Reason (optional)" hint="Shared with the brand."><Textarea maxLength={300} rows={3} value={reason} onValue={setReason} /></Field><Notice>{error}</Notice><Button variant="danger" disabled={busy} onClick={() => respond(false)}>Decline invitation</Button></div></Modal>}
    </Card>
  );
}
export default function Invitations() {
  const { data, error, reload } = useApi("/invitations");
  useLive((event) => event.type === "notification" && reload());
  return (
    <>
      <PageHeader title="Invitations" description="Brands that want to work with you." />
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : !data.invitations.length ? <Empty title="No invitations yet">A complete, approved profile with a strong portfolio is the best way to get noticed.</Empty> : <div className="space-y-4">{data.invitations.map((item) => <Invitation key={item.id} item={item} reload={reload} />)}</div>}
    </>
  );
}
