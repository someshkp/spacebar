"use client";
import Link from "next/link";
import Progress from "./Progress";
import { Badge, day, money } from "./ui";

export default function CampaignList({ campaigns, base, showBrand }) {
  return (
    <ul className="space-y-3">
      {campaigns.map((c) => (
        <li key={c.id}>
          <Link href={`${base}/${c.id}`} className="block rounded-2xl bg-studio-card p-5 transition-colors hover:bg-[#1b1f26] sm:p-6">
            <span className="flex flex-wrap items-start justify-between gap-3">
              <span className="min-w-0 flex-1 basis-48"><span className="block font-semibold [overflow-wrap:anywhere]">{c.title}</span><span className="mt-0.5 block text-sm text-white/60">{[showBrand && c.brand.name, c.niche, c.platform].filter(Boolean).join(" · ") || "Draft brief"}</span></span>
              <Badge status={c.status} />
            </span>
            <span className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
              <Progress status={c.status} className="min-w-0 flex-1 basis-56" />
              {[["Budget", money(c.totalBudget)], ["Creators", `${c.counts.collaborations} of ${c.creatorCount}`], ["Deadline", c.deadline ? day(c.deadline) : "Not set"]].map(([label, value]) => <span key={label} className="text-sm"><span className="block text-xs text-white/55">{label}</span><span className="mt-0.5 block font-medium">{value}</span></span>)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
