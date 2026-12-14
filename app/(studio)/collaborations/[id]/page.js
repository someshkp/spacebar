"use client";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Brief from "../../../components/studio/Brief";
import { Avatar, Badge, Button, Card, Field, Input, Loading, Modal, Notice, Tabs, Textarea, UploadButton, day, inputClass, money, time } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi, useLive } from "../../../lib/hooks";

const FILES = "video/mp4,video/quicktime,image/jpeg,image/png,image/webp,application/pdf";
function FileLink({ file }) {
  if (!file) return null;
  if (file.mimeType.startsWith("video/")) return <video src={file.url} controls preload="metadata" playsInline aria-label={file.name} className="mt-2 max-h-80 w-full rounded-xl bg-black" />;
  // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs cannot be optimized
  if (file.mimeType.startsWith("image/")) return <a href={file.url} target="_blank" rel="noreferrer"><img src={file.url} alt={file.name} className="mt-2 max-h-80 rounded-xl" /></a>;
  return <a href={file.url} target="_blank" rel="noreferrer" className="mt-2 block text-blue-300 underline [overflow-wrap:anywhere]">{file.name}</a>;
}

function Messages({ collab, at, reload, closed }) {
  const [body, setBody] = useState("");
  const { busy, error, run } = useAction();
  const list = useRef(null);
  const count = collab.messages.length;
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [count]);
  const send = () => body.trim() && !busy && run(async () => { await api(`${at}/messages`, { method: "POST", body: { body } }); setBody(""); await reload(); });
  const other = collab.viewer === "brand" ? collab.creator.name : collab.brand.name;
  return (
    <Card title="Messages" className="flex flex-col">
      <div ref={list} role="log" aria-label="Messages" tabIndex={0} className="max-h-[28rem] min-h-40 space-y-3 overflow-y-auto pr-1">
        {!count && <p className="py-10 text-center text-sm text-white/60">{collab.viewer === "admin" ? "No messages." : `Say hello to ${other}.`}</p>}
        {collab.messages.map((m) => (
          <div key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-6 ${m.mine ? "ml-auto bg-accent-blue/25" : "bg-white/10"}`}>
            {collab.viewer === "admin" && <p className="text-xs font-medium text-white/60">{m.from === "brand" ? collab.brand.name : collab.creator.name}</p>}
            {m.body && <p className="whitespace-pre-line [overflow-wrap:anywhere]">{m.body}</p>}
            <FileLink file={m.file} />
            <p className="mt-1 text-[11px] text-white/55">{time(m.createdAt)}</p>
          </div>
        ))}
      </div>
      {!closed && (
        <form className="mt-4 space-y-3 border-t border-white/10 pt-4" onSubmit={(event) => { event.preventDefault(); send(); }}>
          <textarea aria-label="Message" rows={2} maxLength={4000} placeholder="Type a message" className={inputClass} value={body} onChange={(event) => setBody(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} />
          <Notice>{error}</Notice>
          <div className="flex items-start justify-between gap-3"><UploadButton small purpose="collaboration" collaborationId={collab.id} accept={FILES} onFile={async (file) => { await api(`${at}/messages`, { method: "POST", body: { body: "", fileId: file.id } }); await reload(); }}>Share a file</UploadButton><Button small type="submit" disabled={busy || !body.trim()}>Send</Button></div>
        </form>
      )}
    </Card>
  );
}

function ProposalForm({ collab, at, reload, onClose }) {
  const latest = collab.quotations[0];
  const brief = collab.campaign;
  const [form, setForm] = useState(() => ({
    amount: latest?.amount ?? collab.invitation.offeredAmount ?? "", deadline: latest?.deadline || brief.deadline || "", revisions: latest?.revisions ?? brief.revisions, terms: latest?.terms || "",
    deliverables: latest?.deliverables || brief.deliverables.flatMap((d) => Array.from({ length: d.quantity }, (_, i) => ({ title: d.quantity > 1 ? `${d.format} ${i + 1}` : d.format, dueDate: "" }))),
  }));
  const { busy, error, run } = useAction();
  const set = (key) => (value) => setForm((old) => ({ ...old, [key]: value }));
  const item = (index, changes) => set("deliverables")(form.deliverables.map((d, i) => (i === index ? { ...d, ...changes } : d)));
  const send = (event) => { event.preventDefault(); run(async () => { await api(`${at}/quotations`, { method: "POST", body: form }); await reload(); onClose(); }); };
  return (
    <Modal wide title={latest ? "Send a new proposal" : "Send a proposal"} onClose={onClose}>
      <form onSubmit={send} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-3"><Field label="Amount to the creator (₹)" required hint="Enter 0 for gifted or exchange work."><Input required type="number" min={0} value={form.amount} onValue={set("amount")} /></Field><Field label="Final deadline" required><Input required type="date" value={form.deadline} onValue={set("deadline")} /></Field><Field label="Revisions per deliverable"><Input required type="number" min={0} max={10} value={form.revisions} onValue={set("revisions")} /></Field></div>
        <fieldset className="space-y-3"><legend className="mb-2 text-sm font-medium">Deliverables</legend>
          {form.deliverables.map((d, i) => <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_11rem_auto]"><Input aria-label="Deliverable" required maxLength={160} value={d.title} onValue={(title) => item(i, { title })} /><Button variant="quiet" className="sm:order-last" onClick={() => set("deliverables")(form.deliverables.filter((_, n) => n !== i))}>Remove</Button><Input aria-label="Due date" type="date" max={form.deadline || undefined} value={d.dueDate} onValue={(dueDate) => item(i, { dueDate })} /></div>)}
          <Button small variant="secondary" onClick={() => set("deliverables")([...form.deliverables, { title: "", dueDate: "" }])}>Add deliverable</Button>
          <p className="text-xs text-white/55">Without a due date, an item is due on the final deadline.</p>
        </fieldset>
        <Field label="Terms" hint="Usage rights, exclusivity, shipping, how and when payment is made."><Textarea maxLength={3000} value={form.terms} onValue={set("terms")} /></Field>
        <Notice>{error}</Notice>
        <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send proposal"}</Button>
      </form>
    </Modal>
  );
}
function Proposal({ quote, at, reload, canAct, onCounter }) {
  const { busy, error, run } = useAction();
  const respond = (accept) => run(async () => { await api(`${at}/quotations/${quote.id}/respond`, { method: "POST", body: { accept } }); await reload(); });
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2"><p><span className="text-xl font-bold">{money(quote.amount)}</span> <span className="text-white/60">proposed by {quote.mine ? "you" : quote.by}</span></p><Badge status={quote.status} /></div>
      <ul className="list-disc space-y-1 pl-5 text-white/80">{quote.deliverables.map((d, i) => <li key={i}>{d.title}, due {day(d.dueDate)}</li>)}</ul>
      <p className="text-white/60">{quote.revisions} {quote.revisions === 1 ? "revision" : "revisions"} per deliverable · final deadline {day(quote.deadline)}</p>
      {quote.terms && <p className="whitespace-pre-line leading-6 text-white/75 [overflow-wrap:anywhere]">{quote.terms}</p>}
      <Notice>{error}</Notice>
      {quote.status === "proposed" && canAct && (quote.mine ? <p className="text-white/60">Waiting for their response.</p> : <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => respond(true)}>Accept and agree</Button><Button variant="secondary" disabled={busy} onClick={onCounter}>Counter</Button><Button variant="quiet" disabled={busy} onClick={() => respond(false)}>Decline</Button></div>)}
    </div>
  );
}

function Deliverable({ item, collab, at, reload }) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [feedback, setFeedback] = useState("");
  const { busy, error, run } = useAction();
  const working = ["active", "submitted", "revision_requested"].includes(collab.status);
  const creatorTurn = working && collab.viewer === "creator" && ["pending", "revision_requested"].includes(item.status);
  const brandTurn = working && collab.viewer === "brand" && item.status === "submitted";
  const submit = () => run(async () => { await api(`${at}/deliverables/${item.id}/submit`, { method: "POST", body: { link, note, fileId: file?.id } }); setOpen(false); setLink(""); setNote(""); setFile(null); await reload(); });
  const review = (approve) => run(async () => { await api(`${at}/deliverables/${item.id}/review`, { method: "POST", body: { approve, feedback } }); setFeedback(""); await reload(); });
  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-medium [overflow-wrap:anywhere]">{item.title}</h3><p className="text-xs text-white/60">Due {day(item.dueDate)} · {item.revisionsUsed} of {collab.revisionsAllowed} revisions used</p></div><Badge status={item.status} /></div>
      {item.submissions.map((s) => (
        <div key={s.id} className="mt-3 rounded-xl bg-white/5 p-4 text-sm leading-6">
          <p className="font-medium">Version {s.version} <span className="font-normal text-white/55">{time(s.createdAt)}</span></p>
          {s.note && <p className="whitespace-pre-line text-white/75 [overflow-wrap:anywhere]">{s.note}</p>}
          {s.link && <a href={s.link} target="_blank" rel="noreferrer noopener" className="block truncate text-blue-300 hover:underline">{s.link}</a>}
          <FileLink file={s.file} />
          {s.feedback && <p className="mt-2 whitespace-pre-line border-t border-white/10 pt-2 [overflow-wrap:anywhere]"><span className="font-medium">Feedback: </span>{s.feedback}</p>}
        </div>
      ))}
      <div className="mt-3 space-y-3">
        {creatorTurn && !open && <Button small onClick={() => setOpen(true)}>Submit content</Button>}
        {creatorTurn && open && <div className="space-y-4 rounded-xl border border-white/10 p-4">
          <div className="flex flex-wrap items-center gap-3"><UploadButton small purpose="collaboration" collaborationId={collab.id} accept={FILES} onFile={setFile}>{file ? "Replace file" : "Upload file"}</UploadButton>{file && <span className="text-sm text-white/70 [overflow-wrap:anywhere]">{file.name}</span>}</div>
          <Field label="Or paste a link"><Input type="url" placeholder="https://" value={link} onValue={setLink} /></Field>
          <Field label="Note for the brand"><Textarea rows={2} maxLength={1000} value={note} onValue={setNote} /></Field>
          <div className="flex gap-2"><Button small disabled={busy || (!file && !link)} onClick={submit}>{busy ? "Submitting…" : "Submit for approval"}</Button><Button small variant="quiet" onClick={() => setOpen(false)}>Close</Button></div>
        </div>}
        {brandTurn && <><Field label="Feedback" hint="Needed if you request changes."><Textarea rows={2} maxLength={2000} value={feedback} onValue={setFeedback} /></Field><div className="flex flex-wrap gap-2"><Button small disabled={busy} onClick={() => review(true)}>Approve</Button><Button small variant="secondary" disabled={busy || !feedback.trim()} onClick={() => review(false)}>Request changes</Button></div></>}
        <Notice>{error}</Notice>
      </div>
    </li>
  );
}

function Review({ collab, at, reload }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { busy, error, run } = useAction();
  const mine = collab.reviews.some((r) => r.mine);
  return (
    <Card title="Reviews" className="space-y-4">
      {collab.reviews.map((r, i) => <div key={i} className="text-sm leading-6"><p className="font-medium">{r.from} · {r.rating} ★</p>{r.comment && <p className="text-white/70 [overflow-wrap:anywhere]">{r.comment}</p>}</div>)}
      {!mine && collab.viewer !== "admin" && <>
        <fieldset><legend className="mb-2 text-sm font-medium">How was it working together?</legend><div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} out of 5`} aria-pressed={rating === n} onClick={() => setRating(n)} className={`h-10 w-10 cursor-pointer rounded-lg text-2xl hover:bg-white/10 ${n <= rating ? "text-amber-300" : "text-white/25"}`}>★</button>)}</div></fieldset>
        <Field label="Comment (optional)"><Textarea rows={2} maxLength={1000} value={comment} onValue={setComment} /></Field>
        <Notice>{error}</Notice>
        <Button small disabled={busy || !rating} onClick={() => run(async () => { await api(`${at}/reviews`, { method: "POST", body: { rating, comment } }); await reload(); })}>Leave review</Button>
      </>}
    </Card>
  );
}

const NEXT = {
  negotiating: { brand: "Agree the price and deliverables to start work.", creator: "Agree the price and deliverables before you start work." },
  active: { brand: "The creator is working on your content.", creator: "Submit each deliverable when it is ready." },
  submitted: { brand: "Content is waiting for your review.", creator: "The brand is reviewing your content." },
  revision_requested: { brand: "The creator is working on your changes.", creator: "The brand asked for changes. Check the feedback below." },
  approved: { brand: "Everything is approved. Mark the collaboration complete once payment is settled.", creator: "Everything is approved. The brand will mark this complete." },
  disputed: { brand: "Spacebar is reviewing the dispute. You can still send messages.", creator: "Spacebar is reviewing the dispute. You can still send messages." },
};
export default function Workspace() {
  const { id } = useParams();
  const at = `/collaborations/${id}`;
  const { data, error, reload } = useApi(at);
  const [tab, setTab] = useState("work");
  const [proposing, setProposing] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const action = useAction();
  useLive((event) => { if ((event.type === "collaboration" && event.id === id) || event.type === "ready") reload(); });
  useEffect(() => { api("/notifications/read", { method: "POST", body: { link: at } }).then(() => window.dispatchEvent(new CustomEvent("spacebar:live", { detail: { type: "notification" } }))).catch(() => {}); }, [at, data]);
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const c = data.collaboration;
  const member = c.viewer !== "admin";
  const closed = !member || ["completed", "cancelled"].includes(c.status);
  const other = c.viewer === "creator" ? c.brand : c.creator;
  const agreed = c.agreedAmount != null;
  const change = (status) => action.run(async () => { await api(`${at}/status`, { method: "POST", body: { status, reason } }); setConfirm(null); setReason(""); await reload(); });
  const sizes = Object.entries(c.creatorSizes || {});
  const COPY = {
    completed: ["Mark this complete?", "This closes the workspace for both of you. Make sure payment is settled first."],
    cancelled: ["Cancel this collaboration?", "The workspace closes and the creator's spot on the campaign opens up again."],
    disputed: ["Raise a dispute", "Work pauses while Spacebar reviews what happened. The other party will see your reason."],
  };
  return (
    <>
      <header className="mb-6 flex flex-wrap items-center gap-4">
        <Avatar src={other.avatarUrl || other.logoUrl} name={other.name} size="h-12 w-12" />
        <div className="min-w-0 flex-1 basis-56"><h1 className="text-xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">{c.brand.name} × {c.creator.name}</h1><p className="text-sm text-white/60 [overflow-wrap:anywhere]">{c.campaignTitle}</p></div>
        <Badge status={c.status} />
      </header>
      {member && NEXT[c.status] && <div className="mb-5"><Notice tone={c.status === "disputed" ? "warn" : "info"}>{NEXT[c.status][c.viewer]}</Notice></div>}
      {c.disputes.map((d) => <div key={d.id} className="mb-5"><Notice tone={d.status === "open" ? "warn" : "info"}><strong className="font-semibold">Dispute: </strong>{d.reason}{d.resolution && <><br /><strong className="font-semibold">Resolution: </strong>{d.resolution}</>}</Notice></div>)}
      <Tabs label="Workspace sections" value={tab} onValue={setTab} tabs={[["work", "Workspace"], ["brief", "Campaign brief"], ["activity", "Activity"]]} />
      {tab === "brief" && <Card><Brief campaign={c.campaign} /></Card>}
      {tab === "activity" && <Card>{!c.activity.length ? <p className="text-sm text-white/60">Nothing yet.</p> : <ol className="divide-y divide-white/10">{c.activity.map((a) => <li key={a.id} className="py-3 text-sm first:pt-0 last:pb-0"><span className="font-medium">{a.actor || "Former member"}</span> {a.action}{a.detail && <span className="text-white/60 [overflow-wrap:anywhere]"> · {a.detail}</span>}<span className="block text-xs text-white/50">{time(a.created_at)}</span></li>)}</ol>}</Card>}
      {tab === "work" && (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <div className="space-y-5">
            <Card title={agreed ? "Agreement" : "Price and deliverables"} action={c.status === "negotiating" && member && <Button small variant={c.quotations.length ? "secondary" : "primary"} onClick={() => setProposing(true)}>{c.quotations.length ? "New proposal" : "Send proposal"}</Button>}>
              {agreed ? (
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-xs text-white/55">Agreed amount</dt><dd className="mt-1 text-lg font-bold">{money(c.agreedAmount)}</dd></div><div><dt className="text-xs text-white/55">Deadline</dt><dd className="mt-1 text-lg font-bold">{day(c.deadline)}</dd></div>
                  {c.serviceFee != null && <div><dt className="text-xs text-white/55">Spacebar service fee</dt><dd className="mt-1">{money(c.serviceFee)}</dd></div>}<div><dt className="text-xs text-white/55">Revisions per deliverable</dt><dd className="mt-1">{c.revisionsAllowed}</dd></div>
                  {c.terms && <div className="col-span-2"><dt className="text-xs text-white/55">Terms</dt><dd className="mt-1 whitespace-pre-line leading-6 [overflow-wrap:anywhere]">{c.terms}</dd></div>}
                </dl>
              ) : c.quotations.length ? <Proposal quote={c.quotations[0]} at={at} reload={reload} canAct={member && c.status === "negotiating"} onCounter={() => setProposing(true)} /> : <p className="text-sm leading-6 text-white/65">{c.invitation.offeredAmount ? `The invitation offered ${money(c.invitation.offeredAmount)}. ` : "The brand asked for a quotation. "}Either of you can send the first proposal.</p>}
            </Card>
            {c.deliverables.length > 0 && <Card title="Deliverables"><ul className="divide-y divide-white/10">{c.deliverables.map((item) => <Deliverable key={item.id} item={item} collab={c} at={at} reload={reload} />)}</ul></Card>}
            {sizes.length > 0 && <Card title="Creator's sizes"><p className="text-sm text-white/75">{sizes.map(([key, value]) => `${key[0].toUpperCase()}${key.slice(1)}: ${value}`).join(" · ")}</p></Card>}
            {c.status === "completed" && <Review collab={c} at={at} reload={reload} />}
            {member && !closed && <div className="flex flex-wrap gap-2">
              {c.status === "approved" && c.viewer === "brand" && <Button onClick={() => setConfirm("completed")}>Mark complete</Button>}
              {c.status === "negotiating" && <Button small variant="quiet" onClick={() => setConfirm("cancelled")}>Cancel collaboration</Button>}
              {["active", "submitted", "revision_requested", "approved"].includes(c.status) && <Button small variant="quiet" onClick={() => setConfirm("disputed")}>Raise a dispute</Button>}
            </div>}
          </div>
          <Messages collab={c} at={at} reload={reload} closed={closed} />
        </div>
      )}
      {proposing && <ProposalForm collab={c} at={at} reload={reload} onClose={() => setProposing(false)} />}
      {confirm && <Modal title={COPY[confirm][0]} onClose={() => setConfirm(null)}><div className="space-y-4"><p className="text-sm leading-6 text-white/70">{COPY[confirm][1]}</p>{confirm !== "completed" && <Field label={confirm === "disputed" ? "What happened?" : "Reason (optional)"} required={confirm === "disputed"}><Textarea maxLength={2000} value={reason} onValue={setReason} /></Field>}<Notice>{action.error}</Notice><Button variant={confirm === "completed" ? "primary" : "danger"} disabled={action.busy || (confirm === "disputed" && !reason.trim())} onClick={() => change(confirm)}>{{ completed: "Mark complete", cancelled: "Cancel collaboration", disputed: "Raise dispute" }[confirm]}</Button></div></Modal>}
    </>
  );
}
