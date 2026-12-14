"use client";
import Link from "next/link";
import { useState } from "react";
import Table from "../../../components/studio/Table";
import { Badge, Button, ButtonLink, Card, Field, Loading, Modal, Notice, PageHeader, Select, Textarea, day, money } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi } from "../../../lib/hooks";

function Resolve({ item, onClose, onDone }) {
  const [outcome, setOutcome] = useState("resume");
  const [resolution, setResolution] = useState("");
  const { busy, error, run } = useAction();
  return (
    <Modal title="Resolve dispute" onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); run(async () => { await api(`/admin/disputes/${item.dispute.id}/resolve`, { method: "POST", body: { outcome, resolution } }); await onDone(); }); }}>
        <p className="text-sm leading-6 [overflow-wrap:anywhere]"><strong>{item.dispute.raisedBy}:</strong> {item.dispute.reason}</p>
        <Field label="Outcome"><Select placeholder={null} options={{ resume: "Continue the collaboration", completed: "Close as completed", cancelled: "Cancel the collaboration" }} value={outcome} onValue={setOutcome} /></Field>
        <Field label="Explanation" required hint="Both parties will see this."><Textarea required maxLength={2000} value={resolution} onValue={setResolution} /></Field>
        <Notice>{error}</Notice>
        <Button type="submit" disabled={busy}>Resolve dispute</Button>
      </form>
    </Modal>
  );
}
export default function AdminCollaborations() {
  const { data, error, reload } = useApi("/admin/collaborations");
  const [resolving, setResolving] = useState(null);
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const disputes = data.collaborations.filter((k) => k.dispute);
  return (
    <>
      <PageHeader title="Collaborations" />
      {disputes.length > 0 && <div className="mb-6 space-y-3">{disputes.map((k) => <Card key={k.id} title={`Dispute: ${k.brand} × ${k.creator}`}><p className="text-sm leading-6 text-white/75 [overflow-wrap:anywhere]">{k.dispute.raisedBy}: {k.dispute.reason}</p><div className="mt-4 flex gap-2"><Button small onClick={() => setResolving(k)}>Resolve</Button><ButtonLink small variant="secondary" href={`/collaborations/${k.id}`}>Open workspace</ButtonLink></div></Card>)}</div>}
      <Table empty="No collaborations yet" rows={data.collaborations} columns={[
        ["Collaboration", (k) => <Link href={`/collaborations/${k.id}`} className="font-medium hover:text-blue-300">{k.brand} × {k.creator}<span className="block text-xs font-normal text-white/55">{k.campaign}</span></Link>],
        ["Creator amount", (k) => money(k.agreed_amount)], ["Service fee", (k) => money(k.service_fee)], ["Deadline", (k) => day(k.deadline)], ["Status", (k) => <Badge status={k.status} />],
      ]} />
      {resolving && <Resolve item={resolving} onClose={() => setResolving(null)} onDone={async () => { setResolving(null); await reload(); }} />}
    </>
  );
}
