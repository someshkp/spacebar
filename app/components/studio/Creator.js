"use client";
import Link from "next/link";
import { useOptions } from "../../lib/hooks";
import { Avatar, Badge, compact, money } from "./ui";

const startingRate = (creator) => (creator.rates.length ? Math.min(...creator.rates.map((r) => r.amount)) : null);
export function rateText(creator) {
  const rate = startingRate(creator);
  if (creator.ratesDiscuss) return "Discuss per campaign";
  if (!rate) return "Rates on request";
  return `From ${money(rate)}${creator.ratesNegotiable ? " · negotiable" : ""}`;
}
const place = (creator) => [creator.city, creator.state].filter(Boolean).join(", ");

export function Thumb({ item, className = "aspect-[4/5]" }) {
  if (item?.thumbnailUrl)
    // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs cannot be optimized
    return <img src={item.thumbnailUrl} alt={item.title} loading="lazy" className={`w-full object-cover ${className}`} />;
  if (item?.kind === "video") return <video src={`${item.url}#t=1`} preload="metadata" muted playsInline aria-label={item.title} className={`w-full bg-black object-cover ${className}`} />;
  return <div className={`flex w-full items-center justify-center bg-white/5 px-4 text-center text-xs text-white/50 ${className}`}>{item ? (item.kind === "link" ? "External link" : item.title) : "No preview"}</div>;
}

export function CreatorCard({ creator, href, children }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-studio-card transition-transform duration-200 motion-safe:hover:-translate-y-1">
      <Link href={href} className="group block">
        <Thumb item={creator.portfolio[0]} className="aspect-[4/3]" />
        <div className="p-4">
          <div className="flex items-center gap-3">
            <Avatar src={creator.avatarUrl} name={creator.name} size="h-10 w-10" />
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold group-hover:text-blue-300">{creator.name}</h3>
              <p className="truncate text-xs text-white/60">{place(creator) || `@${creator.username}`}</p>
            </div>
          </div>
          <p className="mt-3 truncate text-sm text-white/80">{creator.niches.map((n) => n.niche).join(", ")}</p>
          <p className="mt-1 text-xs text-white/60">{creator.socials[0] && `${creator.socials[0].platform} ${compact(creator.socials[0].followers)} · `}{rateText(creator)}</p>
          {!creator.available && <p className="mt-2 text-xs text-amber-200">Not taking campaigns right now</p>}
        </div>
      </Link>
      {children && <div className="mt-auto flex flex-wrap gap-2 px-4 pb-4">{children}</div>}
    </article>
  );
}

const safeProfile = (platform, handle) => {
  const name = handle.replace(/^@/, "");
  if (!/^[\w.-]+$/.test(name)) return null;
  return { Instagram: `https://instagram.com/${name}`, YouTube: `https://youtube.com/@${name}`, X: `https://x.com/${name}`, Facebook: `https://facebook.com/${name}`, Pinterest: `https://pinterest.com/${name}` }[platform] || null;
};
const Detail = ({ label, children }) => children ? <div><dt className="text-xs text-white/55">{label}</dt><dd className="mt-1 text-sm leading-6 [overflow-wrap:anywhere]">{children}</dd></div> : null;

// The full public profile: used on the public page, in the creator's own preview and by admins.
export function CreatorProfile({ creator, reviews = [] }) {
  const options = useOptions();
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start gap-5">
        <Avatar src={creator.avatarUrl} name={creator.name} size="h-20 w-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{creator.name}</h1>
          <p className="mt-1 text-sm text-white/60">{[creator.username && `@${creator.username}`, place(creator)].filter(Boolean).join(" · ")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={creator.available ? "good" : "warn"}>{creator.available ? "Available" : "Unavailable"}</Badge>
            {creator.rating && <Badge>{creator.rating} ★</Badge>}
            {creator.completedCollaborations > 0 && <Badge>{creator.completedCollaborations} completed on Spacebar</Badge>}
          </div>
        </div>
      </header>
      {creator.bio && <p className="max-w-3xl whitespace-pre-line leading-7 text-white/80 [overflow-wrap:anywhere]">{creator.bio}</p>}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Portfolio</h2>
        {!creator.portfolio.length ? <p className="text-sm text-white/60">No portfolio items yet.</p> : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {creator.portfolio.map((item) => (
              <li key={item.id} className="overflow-hidden rounded-2xl bg-studio-card">
                {item.kind === "video" ? <video src={item.url} poster={item.thumbnailUrl || undefined} controls preload="metadata" playsInline className="aspect-[4/5] w-full bg-black object-cover" /> : <a href={item.url || item.externalUrl} target="_blank" rel="noreferrer noopener"><Thumb item={item} /></a>}
                <div className="p-3"><p className="truncate text-sm font-medium">{item.title}</p><p className="mt-0.5 truncate text-xs text-white/60">{[item.contentType, item.brandName].filter(Boolean).join(" · ")}</p></div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Niches">{creator.niches.map((n) => [n.niche, n.subcategories.length && `(${n.subcategories.join(", ")})`].filter(Boolean).join(" ")).join("; ")}</Detail>
        <Detail label="Content">{creator.capabilities.join(", ")}</Detail>
        <Detail label="Style">{creator.contentStyle}</Detail>
        <Detail label="Languages">{creator.languages.join(", ")}</Detail>
        <Detail label="Experience">{creator.experienceLevel}</Detail>
        <Detail label="Turnaround">{creator.turnaroundDays && `About ${creator.turnaroundDays} days`}</Detail>
        <Detail label="Open to">{creator.collabTypes.join(", ")}</Detail>
        <Detail label="Production">{[creator.studioAccess && "Studio access", creator.travelAvailable && "Can travel", creator.acceptsSamples && "Accepts samples", ...creator.equipment, ...creator.software].filter(Boolean).join(", ")}</Detail>
        <Detail label="Has worked with">{creator.brandsWorked.join(", ")}</Detail>
      </dl>
      <div className="grid gap-5 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-semibold">Starting rates</h2>
          {creator.rates.length > 0 && <ul className="divide-y divide-white/10">{creator.rates.map((r) => <li key={r.service} className="flex justify-between py-2 text-sm"><span className="text-white/70">{options?.services[r.service] || r.service}</span><span className="font-semibold tabular-nums">{money(r.amount)}</span></li>)}</ul>}
          <p className="mt-2 text-xs leading-5 text-white/55">{creator.ratesDiscuss ? "This creator prefers to discuss rates per campaign." : creator.rates.length ? `Final pricing is agreed per campaign.${creator.ratesNegotiable ? " Open to negotiation." : ""}` : "Rates are shared on request."}</p>
        </section>
        <section>
          <h2 className="mb-3 text-lg font-semibold">Social accounts</h2>
          <ul className="divide-y divide-white/10">{creator.socials.map((s) => { const url = safeProfile(s.platform, s.handle); return <li key={s.platform} className="flex justify-between gap-4 py-2 text-sm"><span className="min-w-0 truncate">{s.platform} · {url ? <a href={url} target="_blank" rel="noreferrer noopener" className="text-blue-300 hover:underline">{s.handle}</a> : s.handle}</span><span className="shrink-0 tabular-nums text-white/70">{compact(s.followers)}</span></li>; })}</ul>
        </section>
      </div>
      {reviews.length > 0 && <section><h2 className="mb-3 text-lg font-semibold">Reviews from brands</h2><ul className="space-y-3">{reviews.map((r, i) => <li key={i} className="rounded-2xl border border-white/10 p-4 text-sm"><p className="font-medium">{r.author} · {r.rating} ★</p>{r.comment && <p className="mt-1 leading-6 text-white/70 [overflow-wrap:anywhere]">{r.comment}</p>}</li>)}</ul></section>}
    </div>
  );
}
