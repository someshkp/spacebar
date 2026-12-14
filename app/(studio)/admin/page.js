"use client";
import Hero, { LogoMark } from "../../components/studio/Hero";
import Icon from "../../components/studio/Icon";
import { Meter } from "../../components/studio/Progress";
import { ButtonLink, Card, Loading, Notice, Stats, money } from "../../components/studio/ui";
import { useApi, useLive } from "../../lib/hooks";

const rate = (part, whole) => (whole ? `${Math.round((100 * part) / whole)}%` : "—");
const QUEUE = [["disputes_open", "open dispute", "Resolve disputes", "/admin/collaborations"], ["creators_to_review", "creator profile", "Review creators", "/admin/creators"], ["campaigns_to_review", "campaign", "Review campaigns", "/admin/campaigns"]];
// How matches turn into finished work. One measure, one hue, each value at its bar.
function Funnel({ rows }) {
  const top = Math.max(...rows.map(([, value]) => value), 1);
  return (
    <ol className="space-y-4">
      {rows.map(([label, value], i) => {
        const before = rows[i - 1];
        return (
          <li key={label} title={before?.[1] ? `${value}, ${rate(value, before[1])} of ${before[0].toLowerCase()}` : String(value)} className="group grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]">
            <span className="text-white/75">{label}</span>
            <span className="flex items-center gap-3">{value > 0 && <span className="h-5 rounded-r bg-accent-blue transition-colors group-hover:bg-blue-300" style={{ width: `${(88 * value) / top}%` }} />}<span className="font-semibold">{value}</span></span>
          </li>
        );
      })}
    </ol>
  );
}
const Rows = ({ items }) => <dl className="divide-y divide-white/[0.07] text-sm">{items.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-3.5 first:pt-0 last:pb-0"><dt className="text-white/75">{label}</dt><dd className="shrink-0 font-semibold tabular-nums">{value}</dd></div>)}</dl>;
export default function AdminOverview() {
  const { data, error, reload } = useApi("/admin/overview");
  useLive((event) => event.type === "notification" && reload());
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const { stats: s, targets } = data;
  const queue = QUEUE.filter(([key]) => s[key]);
  const waiting = queue.reduce((sum, [key]) => sum + s[key], 0);
  const parts = queue.map(([key, name]) => `${s[key]} ${name}${s[key] === 1 ? "" : "s"}`);
  return (
    <div className="space-y-8">
      <Hero
        title={waiting ? `${waiting} ${waiting === 1 ? "thing needs" : "things need"} you` : "You are all caught up"}
        message={waiting ? `Waiting for review: ${new Intl.ListFormat("en").format(parts)}.` : "New profiles, campaigns and disputes will show up here."}
        center={<LogoMark />}
        actions={queue.length > 0 && queue.map(([key, , label, href], i) => <ButtonLink key={key} variant={i ? "onBlue" : "light"} href={href}>{label}{!i && <Icon name="arrow" size={18} />}</ButtonLink>)}
      />
      <Stats items={[["Creators", s.creators, `${s.creators_approved} approved, ${s.creators_incomplete} incomplete`], ["Brands", s.brands, `${s.repeat_brands} with more than one campaign`], ["Campaigns submitted", s.campaigns_submitted, `${s.campaigns_approved} approved, ${s.campaigns_completed} completed`], ["Active collaborations", s.collaborations_active, `${s.collaborations_completed} completed`]]} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Card title="From match to finished work"><Funnel rows={[["Creators matched", s.matches], ["Invitations sent", s.invitations], ["Invitations accepted", s.invitations_accepted], ["Work completed", s.collaborations_completed]]} /></Card>
          <Card title="Conversion"><Rows items={[
            ["Creators who submitted a profile", rate(s.creators_submitted_ever, s.creators)], ["Brands that submitted a campaign", rate(s.brands_with_campaign, s.brands)], ["Invitations accepted, of those answered", rate(s.invitations_accepted, s.invitations_answered)],
            ["Approved campaigns completed", rate(s.campaigns_completed, s.campaigns_approved)], ["Average time from approval to first invitation", s.hours_to_first_invite == null ? "—" : `${s.hours_to_first_invite} hours`],
          ]} /></Card>
        </div>
        <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <Card title="Service fees"><p className="text-3xl font-bold tracking-tight">{money(s.fees_completed)}</p><p className="mb-6 mt-1 text-sm text-white/60">from completed work</p><Rows items={[["Fees on work in progress", money(s.fees_pending)], ["Creator pay, completed work", money(s.creator_value)]]} /><p className="mt-5 text-xs leading-5 text-white/55">Agreed amounts. Spacebar does not process payments yet, so confirm money received separately.</p></Card>
          <Card title="Launch targets" className="space-y-5">{[["Approved creators", s.creators_approved, targets.creators], ["Brands", s.brands, targets.brands], ["Campaigns submitted", s.campaigns_submitted, targets.campaigns], ["Completed collaborations", s.collaborations_completed, targets.completed]].map(([label, value, target]) => <Meter key={label} label={label} value={value} max={target} text={`${value} of ${target}`} />)}</Card>
        </div>
      </div>
    </div>
  );
}
