"use client";
import Link from "next/link";
import Progress from "./Progress";
import { Avatar, Badge, Empty, day, money } from "./ui";

export default function CollaborationList({ items, viewer, emptyText }) {
  if (!items.length) return <Empty title="No collaborations yet">{emptyText}</Empty>;
  return (
    <ul className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl bg-studio-card">
      {items.map((item) => {
        const other = viewer === "business" ? item.creator : item.brand;
        return (
          <li key={item.id}>
            <Link href={`/collaborations/${item.id}`} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-5 transition-colors hover:bg-white/[0.04]">
              <Avatar src={other.avatarUrl || other.logoUrl} name={other.name} size="h-12 w-12" />
              <span className="min-w-0 flex-1 basis-40"><span className="block truncate font-semibold">{other.name}</span><span className="block truncate text-sm text-white/60">{item.campaignTitle}</span></span>
              <Progress kind="collaboration" status={item.status} className="w-36" />
              <span className="min-w-24 text-sm font-medium">{item.agreedAmount == null ? "No price yet" : money(item.agreedAmount)}{item.deadline && <span className="block text-xs font-normal text-white/55">Due {day(item.deadline)}</span>}</span>
              <span className="flex sm:w-40 sm:justify-end"><Badge status={item.status} /></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
