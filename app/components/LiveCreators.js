"use client";
import { useApi } from "../lib/hooks";
import { CreatorCard } from "./studio/Creator";

// Approved marketplace creators. Stays out of the way if there are none, or the API is offline.
export default function LiveCreators() {
  const { data } = useApi("/creators", { anonymous: true });
  if (!data?.creators.length) return null;
  return (
    <section className="mb-14" aria-labelledby="live-creators">
      <h2 id="live-creators" className="text-2xl font-bold tracking-tight">Open for campaigns on Spacebar</h2>
      <p className="mb-5 mt-1 text-sm text-white/65">Reviewed creators you can invite directly.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.creators.slice(0, 8).map((creator) => <CreatorCard key={creator.id} creator={creator} href={`/creators/${creator.id}`} />)}</div>
    </section>
  );
}
