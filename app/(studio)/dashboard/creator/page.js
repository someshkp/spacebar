"use client";
import Link from "next/link";
import CollaborationList from "../../../components/studio/CollaborationList";
import { Thumb } from "../../../components/studio/Creator";
import Hero from "../../../components/studio/Hero";
import Icon from "../../../components/studio/Icon";
import { Meter } from "../../../components/studio/Progress";
import { Avatar, Badge, Button, ButtonLink, Card, Loading, Notice, Stats, day, money } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi, useLive } from "../../../lib/hooks";

const WORK = {
  revision_requested: (k) => [`${k.brand.name} asked for changes to your content.`, "See feedback"],
  active: (k) => [`${k.brand.name} is waiting for your content${k.deadline ? `, due ${day(k.deadline)}` : ""}.`, "Submit content"],
  negotiating: (k) => [`Agree the price and deliverables with ${k.brand.name}.`, "Agree terms"],
};
// The one thing most worth doing now.
function nextStep(me, pending, open) {
  if (["registered", "incomplete"].includes(me.status)) return { text: me.reviewNote ? `Spacebar asked for changes: ${me.reviewNote}` : me.missing.length ? "Finish your profile so brands can find you." : "Your profile is complete. Submit it for review.", label: "Continue profile", href: "/onboarding/creator" };
  if (pending.length) return { text: pending.length === 1 ? `${pending[0].campaign.brand.name} wants to work with you.` : `${pending.length} brands want to work with you.`, label: pending.length === 1 ? "View invitation" : "View invitations", href: "/dashboard/creator/invitations" };
  for (const status of Object.keys(WORK)) {
    const item = open.find((k) => k.status === status);
    if (item) { const [text, label] = WORK[status](item); return { text, label, href: `/collaborations/${item.id}` }; }
  }
  if (["submitted", "under_review"].includes(me.status)) return { text: "Your profile is being reviewed. Brands can find you as soon as it is approved." };
  return { text: open.length ? "You are up to date. The next move is with the brand." : me.available ? "Brands can see you. New portfolio pieces are the best way to get noticed." : "You are paused, so brands cannot send you invitations.", label: "Update portfolio", href: "/onboarding/creator" };
}
export default function CreatorDashboard() {
  const profile = useApi("/creator/profile");
  const invitations = useApi("/invitations");
  const collaborations = useApi("/collaborations");
  const { busy, error, run } = useAction();
  useLive(() => { invitations.reload(); collaborations.reload(); profile.reload(); });
  const failed = profile.error || invitations.error || collaborations.error;
  if (failed) return <Notice>{failed}</Notice>;
  if (!profile.data || !invitations.data || !collaborations.data) return <Loading />;
  const me = profile.data.profile;
  const items = collaborations.data.collaborations;
  const open = items.filter((k) => !["completed", "cancelled"].includes(k.status));
  const sum = (list) => list.reduce((value, k) => value + (k.agreedAmount || 0), 0);
  const pending = invitations.data.invitations.filter((i) => i.status === "pending");
  const draft = ["registered", "incomplete"].includes(me.status);
  const step = nextStep(me, pending, open);
  const brands = [...pending.map((i) => i.campaign.brand), ...items.map((k) => k.brand)];
  const people = [...new Map(brands.map((b) => [b.name, { name: b.name, src: b.logoUrl }])).values()].slice(0, 5);
  return (
    <div className="space-y-8">
      <Hero
        title={`Hi, ${me.firstName || me.name}`}
        message={step.text}
        people={people}
        center={<Avatar src={me.avatarUrl} name={me.firstName || me.name} size="h-20 w-20" solid />}
        actions={step.href && <ButtonLink variant="light" href={step.href}>{step.label}<Icon name="arrow" size={18} /></ButtonLink>}
      />
      <Notice>{error}</Notice>
      <Stats items={[["New invitations", pending.length], ["Open collaborations", open.length], ["Agreed, in progress", money(sum(open))], ["Completed work", money(sum(items.filter((k) => k.status === "completed"))), "Payments happen outside Spacebar for now"]]} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-8">
          {pending.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-semibold tracking-tight">New invitations</h2>
              <ul className="space-y-3">{pending.slice(0, 3).map((i) => (
                <li key={i.id}><Link href="/dashboard/creator/invitations" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-studio-card p-5 ring-1 ring-inset ring-accent-blue/40 transition-colors hover:bg-[#1b1f26]">
                  <Avatar src={i.campaign.brand.logoUrl} name={i.campaign.brand.name} size="h-12 w-12" />
                  <span className="min-w-0 flex-1 basis-40"><span className="block font-semibold [overflow-wrap:anywhere]">{i.campaign.title}</span><span className="block text-sm text-white/60">{i.campaign.brand.name} · due {day(i.campaign.deadline)}</span></span>
                  <span className="sm:text-right"><span className="block text-xl font-bold tracking-tight">{i.offeredAmount ? money(i.offeredAmount) : "Your quote"}</span><span className="block text-xs text-white/55">{i.offeredAmount ? "offered" : "requested"}</span></span>
                </Link></li>
              ))}</ul>
            </section>
          )}
          <section><h2 className="mb-4 text-xl font-semibold tracking-tight">Collaborations</h2><CollaborationList items={items.slice(0, 6)} viewer="creator" emptyText="When you accept a brand's invitation, your shared workspace appears here." /></section>
        </div>
        <Card title="Your profile" action={<Badge status={me.status} />}>
          {me.portfolio.length > 0 && <div className="mb-5 grid max-w-sm grid-cols-3 gap-2">{me.portfolio.slice(0, 3).map((item) => <div key={item.id} className="overflow-hidden rounded-xl"><Thumb item={item} className="aspect-[3/4]" /></div>)}</div>}
          {draft ? <>
            <Meter label="Profile complete" value={me.completion} max={100} text={`${me.completion}%`} />
            {me.missing.length > 0 && <><p className="mt-5 text-xs text-white/55">Still needed</p><ul className="mt-2 space-y-2 text-sm text-white/75">{me.missing.slice(0, 4).map((m) => <li key={m.label} className="flex items-center gap-2.5"><span aria-hidden="true" className="h-2 w-2 rounded-full border border-white/40" />{m.label}</li>)}</ul></>}
          </> : <p className="text-sm leading-6 text-white/70">{me.portfolio.length} portfolio {me.portfolio.length === 1 ? "piece" : "pieces"}. {me.status !== "approved" ? "Brands can see your work after review." : me.available ? "Brands can find and invite you." : "Paused: brands cannot invite you."}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink small variant="secondary" href="/onboarding/creator">{draft ? "Continue" : "Edit profile"}</ButtonLink>
            {me.status === "approved" && <><ButtonLink small variant="secondary" href={`/creators/${me.id}`} target="_blank">Public page</ButtonLink><Button small variant="quiet" disabled={busy} onClick={() => run(async () => profile.setData(await api("/creator/profile", { method: "PATCH", body: { available: !me.available } })))}>{me.available ? "Pause invitations" : "Resume invitations"}</Button></>}
          </div>
        </Card>
      </div>
    </div>
  );
}
