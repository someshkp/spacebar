"use client";
import Link from "next/link";
import { rateText } from "./Creator";
import { Avatar, Badge, compact } from "./ui";

const PARTS = [["niche", "Niche", 25], ["capabilities", "Content", 20], ["budget", "Budget", 20], ["audience", "Audience", 15], ["location", "Location & language", 10], ["availability", "Availability", 10]];
// Explains a match rather than only scoring it.
export default function MatchCard({ item, children }) {
  const { creator } = item;
  return (
    <article className="rounded-2xl bg-studio-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start gap-4">
        <Avatar src={creator.avatarUrl} name={creator.name} size="h-12 w-12" />
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="font-semibold"><Link href={`/creators/${creator.id}`} target="_blank" className="hover:text-blue-300">{creator.name}</Link></h3>
          <p className="text-sm text-white/60">{[creator.city, creator.socials[0] && `${creator.socials[0].platform} ${compact(creator.socials[0].followers)}`, rateText(creator)].filter(Boolean).join(" · ")}</p>
          <div className="mt-2 flex flex-wrap gap-2">{item.pinned && <Badge tone="good">Recommended by Spacebar</Badge>}{item.hidden && <Badge tone="bad">Hidden from brand</Badge>}{item.shortlisted && <Badge>Shortlisted</Badge>}{item.invitation && <Badge status={item.invitation.status}>Invitation {item.invitation.status}</Badge>}</div>
        </div>
        {item.score > 0 && <p className="relative flex h-16 w-16 items-center justify-center"><svg viewBox="0 0 64 64" aria-hidden="true" className="absolute inset-0 -rotate-90"><circle cx="32" cy="32" r="28" fill="none" strokeWidth="5" className="stroke-accent-blue/20" /><circle cx="32" cy="32" r="28" fill="none" strokeWidth="5" strokeLinecap="round" pathLength="100" strokeDasharray={`${item.score} 100`} className="stroke-accent-blue" /></svg><span className="text-lg font-bold">{item.score}<span className="sr-only"> out of 100</span></span></p>}
      </div>
      {item.reasons.length > 0 && <p className="mt-4 text-sm leading-6"><span className="font-medium">Why they match: </span><span className="text-white/75">{item.reasons.join(", ")}.</span></p>}
      {item.gaps.length > 0 && <p className="mt-1 text-sm leading-6"><span className="font-medium">Worth checking: </span><span className="text-white/60">{item.gaps.join(", ")}.</span></p>}
      {item.adminNote && <p className="mt-2 text-sm leading-6 text-emerald-200/90">Spacebar says: {item.adminNote}</p>}
      {item.invitation?.declineReason && <p className="mt-2 text-sm leading-6 text-white/70">Their reason: {item.invitation.declineReason}</p>}
      {item.score > 0 && <details className="mt-3 text-sm"><summary className="w-fit cursor-pointer text-xs font-medium text-white/60 hover:text-white">Score breakdown</summary><dl className="mt-2 grid max-w-xl gap-x-8 sm:grid-cols-2">{PARTS.map(([key, label, max]) => <div key={key} className="flex justify-between border-b border-white/5 py-1.5 text-xs"><dt className="text-white/60">{label}</dt><dd className="tabular-nums">{item.breakdown[key]} / {max}</dd></div>)}</dl></details>}
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </article>
  );
}
