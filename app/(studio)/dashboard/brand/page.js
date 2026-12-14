"use client";
import Link from "next/link";
import CampaignList from "../../../components/studio/CampaignList";
import CollaborationList from "../../../components/studio/CollaborationList";
import Hero, { LogoMark } from "../../../components/studio/Hero";
import Icon from "../../../components/studio/Icon";
import { Meter } from "../../../components/studio/Progress";
import { Avatar, ButtonLink, Card, Empty, Loading, Notice, Stats, money } from "../../../components/studio/ui";
import { useApi, useLive } from "../../../lib/hooks";

const CLOSED = ["completed", "cancelled"];
// Everything waiting on the brand, most urgent first.
function nextSteps(me, campaigns, work) {
  const steps = [];
  if (me.missing.length) steps.push({ text: "Finish your brand profile so you can submit campaigns.", label: "Finish profile", href: "/onboarding/brand" });
  const collaboration = {
    submitted: (k) => [`${k.creator.name} sent content for you to review.`, "Review content"],
    approved: (k) => [`Your content from ${k.creator.name} is approved. Settle payment, then close it.`, "Open workspace"],
    negotiating: (k) => [`Agree the price and deliverables with ${k.creator.name}.`, "Agree terms"],
  };
  for (const [status, describe] of Object.entries(collaboration))
    for (const k of work.filter((item) => item.status === status)) { const [text, label] = describe(k); steps.push({ text, label, href: `/collaborations/${k.id}` }); }
  for (const c of campaigns) {
    if (["published", "matching"].includes(c.status)) steps.push({ text: `Your matches for ${c.title} are ready.`, label: "See matches", href: `/dashboard/brand/campaigns/${c.id}` });
    if (c.status === "draft") steps.push({ text: `${c.title} is still a draft.`, label: "Continue brief", href: `/dashboard/brand/campaigns/${c.id}/edit` });
  }
  return steps;
}
export default function BrandDashboard() {
  const profile = useApi("/brand/profile");
  const campaigns = useApi("/campaigns");
  const collaborations = useApi("/collaborations");
  useLive(() => { campaigns.reload(); collaborations.reload(); });
  const failed = profile.error || campaigns.error || collaborations.error;
  if (failed) return <Notice>{failed}</Notice>;
  if (!profile.data || !campaigns.data || !collaborations.data) return <Loading />;
  const me = profile.data.profile;
  const list = campaigns.data.campaigns;
  const work = collaborations.data.collaborations;
  const live = list.filter((c) => !["draft", ...CLOSED].includes(c.status));
  const total = (key) => list.reduce((sum, c) => sum + (c.counts[key] || 0), 0);
  const budget = live.reduce((sum, c) => sum + (c.creatorBudget || 0), 0);
  const committed = live.reduce((sum, c) => sum + (c.committed || 0), 0);
  const [first, ...rest] = nextSteps(me, list, work);
  const people = [...new Map(work.map((k) => [k.creator.id, { name: k.creator.name, src: k.creator.avatarUrl }])).values()].slice(0, 5);
  return (
    <div className="space-y-8">
      <Hero
        title={me.brandName}
        message={first ? first.text : list.length ? "Nothing needs you right now. We will let you know when a creator replies." : "Tell us what you are promoting and we will match you with creators who suit it."}
        people={people}
        center={me.logoUrl ? <Avatar src={me.logoUrl} name={me.brandName} size="h-20 w-20" /> : <LogoMark />}
        actions={<>
          {first && <ButtonLink variant="light" href={first.href}>{first.label}<Icon name="arrow" size={18} /></ButtonLink>}
          <ButtonLink variant={first ? "onBlue" : "light"} href="/dashboard/brand/campaigns/new"><Icon name="plus" size={18} />Create campaign</ButtonLink>
        </>}
      />
      <Stats items={[["Active campaigns", live.length], ["Creators shortlisted", total("shortlisted")], ["Invitations sent", total("invitations")], ["Open collaborations", work.filter((k) => !CLOSED.includes(k.status)).length]]} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-8">
          <section>
            <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-semibold tracking-tight">Campaigns</h2>{list.length > 4 && <Link href="/dashboard/brand/campaigns" className="text-sm font-medium text-blue-300 hover:text-blue-200">View all {list.length}</Link>}</div>
            {list.length ? <CampaignList campaigns={list.slice(0, 4)} base="/dashboard/brand/campaigns" /> : <Empty title="Create your first campaign" action={<ButtonLink href="/dashboard/brand/campaigns/new">Create campaign</ButtonLink>}>Save as you go and come back any time.</Empty>}
          </section>
          <section><h2 className="mb-4 text-xl font-semibold tracking-tight">Collaborations</h2><CollaborationList items={work.slice(0, 5)} viewer="business" emptyText="A shared workspace opens here when a creator accepts your invitation." /></section>
        </div>
        <aside className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
          {rest.length > 0 && <Card title="Also waiting for you"><ul className="-my-3 divide-y divide-white/[0.07]">{rest.slice(0, 4).map((step) => <li key={step.href + step.label}><Link href={step.href} className="group flex items-center gap-3 py-3 text-sm leading-6"><span className="min-w-0 flex-1 text-white/80 [overflow-wrap:anywhere] group-hover:text-white">{step.text}</span><Icon name="arrow" size={18} className="text-white/50 group-hover:text-white" /></Link></li>)}</ul></Card>}
          {budget > 0 && <Card title="Creator budget"><p className="text-3xl font-bold tracking-tight">{money(budget - committed)}</p><p className="mb-6 mt-1 text-sm text-white/60">left across your active campaigns</p><Meter label="Agreed with creators" value={committed} max={budget} text={money(committed)} /><p className="mt-3 text-xs text-white/55">Out of {money(budget)}. The Spacebar fee is separate.</p></Card>}
          <Card title="Find someone new"><p className="text-sm leading-6 text-white/70">Browse every reviewed creator by niche, platform, city and budget.</p><ButtonLink variant="secondary" className="mt-5 w-full" href="/dashboard/brand/discover"><Icon name="search" size={18} />Find creators</ButtonLink></Card>
        </aside>
      </div>
    </div>
  );
}
