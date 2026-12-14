"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import Brief from "../../../../components/studio/Brief";
import MatchCard from "../../../../components/studio/MatchCard";
import { Avatar, Badge, Button, Card, Empty, Field, Input, Loading, Modal, Notice, PageHeader, Stats, Textarea, money } from "../../../../components/studio/ui";
import { api } from "../../../../lib/api";
import { useAction, useApi } from "../../../../lib/hooks";

const OPEN = ["published", "matching", "creators_invited", "creator_accepted", "in_progress"];
// Recommend any approved creator, even one the rules left out.
function ManualMatch({ onPick, onClose, busy, error }) {
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  const { data } = useApi(`/creators?${new URLSearchParams({ q })}`);
  return (
    <Modal title="Recommend a creator" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Find an approved creator"><Input type="search" placeholder="Name or keyword" value={q} onValue={setQ} /></Field>
        <Field label="Note to the brand (optional)"><Input maxLength={500} value={note} onValue={setNote} /></Field>
        <Notice>{error}</Notice>
        {!data ? <Loading label="Searching…" /> : <ul className="divide-y divide-white/10">{data.creators.map((c) => <li key={c.id} className="flex items-center gap-3 py-3"><Avatar src={c.avatarUrl} name={c.name} size="h-9 w-9" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{c.name}</span><span className="block truncate text-xs text-white/60">{c.niches.map((n) => n.niche).join(", ")}</span></span><Button small disabled={busy} onClick={() => onPick(c.id, note)}>Recommend</Button></li>)}{!data.creators.length && <li className="py-4 text-sm text-white/60">No approved creators found.</li>}</ul>}
      </div>
    </Modal>
  );
}
export default function AdminCampaign() {
  const { id } = useParams();
  const { data, error, setData } = useApi(`/admin/campaigns/${id}`);
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const action = useAction();
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const { campaign: c, creators } = data;
  const open = OPEN.includes(c.status);
  const setStatus = (status) => action.run(async () => { setData(await api(`/admin/campaigns/${id}/status`, { method: "POST", body: { status, note } })); setNote(""); setCancelling(false); });
  const override = (creatorId, body) => action.run(async () => { setData(await api(`/admin/campaigns/${id}/matches/${creatorId}`, { method: "PUT", body })); setAdding(false); });
  return (
    <>
      <PageHeader title={c.title} description={c.brand.name}><Badge status={c.status} />{c.status === "in_progress" && <Button small variant="secondary" disabled={action.busy} onClick={() => setStatus("completed")}>Mark complete</Button>}{!["completed", "cancelled"].includes(c.status) && <Button small variant="quiet" onClick={() => setCancelling(true)}>Cancel campaign</Button>}</PageHeader>
      <div className="space-y-6">
        {!adding && !cancelling && <Notice>{action.error}</Notice>}
        <Stats items={[["Total budget", money(c.totalBudget)], ["Creator budget", money(c.creatorBudget), `${money(c.committed)} committed`], ["Service fee", money(c.serviceFee)], ["Planned Meta ad spend", money(c.metaAdSpend)]]} />
        {c.status === "submitted" && <Card title="Review this campaign" className="space-y-4"><Field label="Note to the brand" hint="Needed if you ask for changes."><Textarea rows={3} maxLength={1000} value={note} onValue={setNote} /></Field><div className="flex flex-wrap gap-2"><Button disabled={action.busy} onClick={() => setStatus("published")}>{action.busy ? "Working…" : "Approve and match creators"}</Button><Button variant="secondary" disabled={action.busy || !note.trim()} onClick={() => setStatus("draft")}>Ask for changes</Button></div></Card>}
        <Card title="Brief"><Brief campaign={c} /></Card>
        {(open || creators.length > 0) && (
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Creators</h2>{open && <div className="flex flex-wrap gap-2"><Button small variant="secondary" onClick={() => setAdding(true)}>Recommend a creator</Button><Button small variant="quiet" disabled={action.busy} onClick={() => action.run(async () => setData(await api(`/admin/campaigns/${id}/match`, { method: "POST" })))}>Run matching again</Button></div>}</div>
            {!creators.length ? <Empty title="No automatic matches">No approved creator meets every requirement. You can still recommend one yourself.</Empty> : <div className="space-y-4">{creators.map((item) => (
              <MatchCard key={item.creator.id} item={item}>{open && <>
                {item.pinned || item.hidden ? <Button small variant="secondary" disabled={action.busy} onClick={() => override(item.creator.id, {})}>Undo override</Button> : <><Button small variant="secondary" disabled={action.busy} onClick={() => override(item.creator.id, { pinned: true })}>Recommend to brand</Button><Button small variant="quiet" disabled={action.busy} onClick={() => override(item.creator.id, { hidden: true })}>Hide from brand</Button></>}
              </>}</MatchCard>
            ))}</div>}
          </section>
        )}
      </div>
      {adding && <ManualMatch busy={action.busy} error={action.error} onClose={() => setAdding(false)} onPick={(creatorId, text) => override(creatorId, { pinned: true, note: text })} />}
      {cancelling && <Modal title="Cancel this campaign?" onClose={() => setCancelling(false)}><div className="space-y-4"><p className="text-sm leading-6 text-white/70">Pending invitations will be withdrawn. This cannot be undone.</p><Field label="Note to the brand"><Textarea rows={3} maxLength={1000} value={note} onValue={setNote} /></Field><Notice>{action.error}</Notice><Button variant="danger" disabled={action.busy} onClick={() => setStatus("cancelled")}>Cancel campaign</Button></div></Modal>}
    </>
  );
}
