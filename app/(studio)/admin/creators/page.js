"use client";
import { useState } from "react";
import { CreatorProfile } from "../../../components/studio/Creator";
import { Avatar, Badge, Button, Empty, Field, Loading, Modal, Notice, PageHeader, Tabs, Textarea } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi } from "../../../lib/hooks";

const GROUPS = { review: ["submitted", "under_review"], approved: ["approved"], incomplete: ["registered", "incomplete"] };
function ReviewCreator({ creator, onClose, onDone }) {
  const [note, setNote] = useState("");
  const { busy, error, run } = useAction();
  const set = (status) => run(async () => { await api(`/admin/creators/${creator.id}/status`, { method: "POST", body: { status, note } }); await onDone(); });
  return (
    <Modal wide title="Creator profile" onClose={onClose}>
      <dl className="mb-6 grid gap-4 rounded-xl bg-white/5 p-4 text-sm sm:grid-cols-3"><div><dt className="text-xs text-white/55">Email</dt><dd className="[overflow-wrap:anywhere]">{creator.email}</dd></div><div><dt className="text-xs text-white/55">Phone</dt><dd>{creator.phone || "—"} {creator.phone && (creator.phoneVerified ? "(verified)" : "(not verified)")}</dd></div><div><dt className="text-xs text-white/55">Status</dt><dd><Badge status={creator.status} /></dd></div></dl>
      <CreatorProfile creator={creator} />
      {["submitted", "under_review"].includes(creator.status) ? (
        <div className="mt-8 space-y-4 border-t border-white/10 pt-5">
          <Field label="Note to the creator" hint="Needed if you ask for changes."><Textarea rows={3} maxLength={1000} value={note} onValue={setNote} /></Field>
          <Notice>{error}</Notice>
          <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => set("approved")}>Approve profile</Button><Button variant="secondary" disabled={busy || !note.trim()} onClick={() => set("incomplete")}>Ask for changes</Button>{creator.status === "submitted" && <Button variant="quiet" disabled={busy} onClick={() => set("under_review")}>Mark as under review</Button>}</div>
        </div>
      ) : creator.status === "approved" && <div className="mt-8 space-y-3 border-t border-white/10 pt-5"><Notice>{error}</Notice><Button variant="secondary" disabled={busy} onClick={() => set("under_review")}>Remove from search and review again</Button></div>}
    </Modal>
  );
}
export default function AdminCreators() {
  const { data, error, reload } = useApi("/admin/creators");
  const [tab, setTab] = useState("review");
  const [open, setOpen] = useState(null);
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const lists = Object.fromEntries(Object.entries(GROUPS).map(([key, statuses]) => [key, data.creators.filter((c) => statuses.includes(c.status))]));
  return (
    <>
      <PageHeader title="Creators" />
      <Tabs label="Creator status" value={tab} onValue={setTab} tabs={[["review", "To review", lists.review.length], ["approved", "Approved", lists.approved.length], ["incomplete", "Incomplete", lists.incomplete.length]]} />
      {!lists[tab].length ? <Empty title="No creators here" /> : <ul className="divide-y divide-white/[0.07] rounded-2xl bg-studio-card">{lists[tab].map((c) => (
        <li key={c.id} className="flex flex-wrap items-center gap-4 p-4"><Avatar src={c.avatarUrl} name={c.name} /><div className="min-w-0 flex-1 basis-48"><p className="truncate font-medium">{c.name}</p><p className="truncate text-sm text-white/60">{[c.niches[0]?.niche, c.city, `${c.portfolio.length} portfolio items`].filter(Boolean).join(" · ")}</p></div><span className="text-sm tabular-nums text-white/60">{c.completion}% complete</span><Badge status={c.status} /><Button small variant="secondary" onClick={() => setOpen(c)}>Open</Button></li>
      ))}</ul>}
      {open && <ReviewCreator creator={open} onClose={() => setOpen(null)} onDone={async () => { setOpen(null); await reload(); }} />}
    </>
  );
}
