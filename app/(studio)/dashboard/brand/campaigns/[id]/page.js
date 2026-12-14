"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import Brief from "../../../../../components/studio/Brief";
import InviteModal from "../../../../../components/studio/InviteModal";
import MatchCard from "../../../../../components/studio/MatchCard";
import { Badge, Button, ButtonLink, Card, Empty, Loading, Modal, Notice, PageHeader, Stats, Tabs, money } from "../../../../../components/studio/ui";
import { api } from "../../../../../lib/api";
import { useAction, useApi, useLive } from "../../../../../lib/hooks";

const OPEN = ["published", "matching", "creators_invited", "creator_accepted", "in_progress"];
export default function CampaignDetail() {
  const { id } = useParams();
  const { data, error, reload, setData } = useApi(`/campaigns/${id}`);
  const [tab, setTab] = useState("matches");
  const [inviting, setInviting] = useState(null);
  const [closing, setClosing] = useState(null);
  const action = useAction();
  useLive((event) => ["notification", "collaboration"].includes(event.type) && reload());
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const { campaign: c, creators } = data;
  const open = OPEN.includes(c.status);
  const merge = (changes) => setData({ ...data, ...changes });
  const lists = { matches: creators, shortlist: creators.filter((x) => x.shortlisted), invited: creators.filter((x) => x.invitation) };
  const close = (status) => action.run(async () => { merge(await api(`/campaigns/${id}/close`, { method: "POST", body: { status } })); setClosing(null); });
  return (
    <>
      <PageHeader title={c.title} description={[c.productName, c.niche, c.platform].filter(Boolean).join(" · ")}>
        <Badge status={c.status} />
        {c.status === "draft" && <ButtonLink href={`/dashboard/brand/campaigns/${id}/edit${c.missing.length ? "" : "?step=6"}`}>{c.missing.length ? "Continue brief" : "Review and submit"}</ButtonLink>}
        {c.status === "in_progress" && <Button small variant="secondary" onClick={() => setClosing("completed")}>Mark complete</Button>}
        {!["completed", "cancelled"].includes(c.status) && <Button small variant="quiet" onClick={() => setClosing("cancelled")}>Cancel campaign</Button>}
      </PageHeader>
      <div className="space-y-6">
        {c.status === "draft" && c.reviewNote && <Notice tone="warn"><strong className="font-semibold">Spacebar asked for changes:</strong> {c.reviewNote}</Notice>}
        {c.status === "submitted" && <Notice tone="info">Spacebar is reviewing this campaign. Your creator matches will be ready as soon as it is approved.</Notice>}
        {(open || c.status === "completed") && <Stats items={[["Creator budget", money(c.creatorBudget)], ["Committed", money(c.committed), `${money(c.creatorBudget - c.committed)} remaining`], ["Invited", c.counts.invitations], ["Collaborations", `${c.counts.collaborations} of ${c.creatorCount}`]]} />}
        {(open || c.status === "completed") && (
          <section>
            <Tabs label="Creators" value={tab} onValue={setTab} tabs={[["matches", "Matches", lists.matches.length], ["shortlist", "Shortlist", lists.shortlist.length], ["invited", "Invited", lists.invited.length], ["brief", "Brief"]]} />
            {!closing && <Notice>{action.error}</Notice>}
            {tab !== "brief" && open && <div className="my-4 flex flex-wrap gap-2">{tab === "matches" && <Button small variant="secondary" disabled={action.busy} onClick={() => action.run(async () => merge(await api(`/campaigns/${id}/match`, { method: "POST" })))}>Refresh matches</Button>}<ButtonLink small variant="quiet" href="/dashboard/brand/discover">Browse all creators</ButtonLink></div>}
            {tab === "brief" ? <Card><Brief campaign={c} /></Card> : !lists[tab].length ? <Empty title={{ matches: "No creators match every requirement yet", shortlist: "Your shortlist is empty", invited: "No invitations sent" }[tab]}>{{ matches: "New creators join regularly. Refresh your matches later, or browse all creators.", shortlist: "Shortlist creators from your matches to compare them here.", invited: "Invite creators from your matches. A workspace opens when they accept." }[tab]}</Empty> : (
              <div className="space-y-4">{lists[tab].map((item) => (
                <MatchCard key={item.creator.id} item={item}>
                  {item.collaboration && <ButtonLink small href={`/collaborations/${item.collaboration.id}`}>Open workspace</ButtonLink>}
                  {open && (!item.invitation || item.invitation.status === "withdrawn") && <Button small disabled={!item.creator.available} onClick={() => setInviting(item.creator)}>Invite</Button>}
                  {open && <Button small variant="secondary" disabled={action.busy} onClick={() => action.run(async () => merge(await api(`/campaigns/${id}/shortlist/${item.creator.id}`, { method: "PUT", body: { shortlisted: !item.shortlisted } })))}>{item.shortlisted ? "Remove from shortlist" : "Shortlist"}</Button>}
                  {item.invitation?.status === "pending" && <Button small variant="quiet" disabled={action.busy} onClick={() => action.run(async () => merge(await api(`/invitations/${item.invitation.id}/withdraw`, { method: "POST" })))}>Withdraw invitation</Button>}
                  <ButtonLink small variant="quiet" href={`/creators/${item.creator.id}`} target="_blank">View profile</ButtonLink>
                </MatchCard>
              ))}</div>
            )}
          </section>
        )}
        {!open && c.status !== "completed" && <Card title="Brief"><Brief campaign={c} /></Card>}
      </div>
      {inviting && <InviteModal creator={inviting} campaign={c} onClose={() => setInviting(null)} onDone={() => { setInviting(null); setTab("invited"); reload(); }} />}
      {closing && <Modal title={closing === "completed" ? "Mark this campaign complete?" : "Cancel this campaign?"} onClose={() => setClosing(null)}><div className="space-y-4"><p className="text-sm leading-6 text-white/70">Pending invitations will be withdrawn, and you will not be able to reopen the campaign.</p><Notice>{action.error}</Notice><Button variant={closing === "completed" ? "primary" : "danger"} disabled={action.busy} onClick={() => close(closing)}>{closing === "completed" ? "Mark complete" : "Cancel campaign"}</Button></div></Modal>}
    </>
  );
}
