"use client";
import { useDeferredValue, useState } from "react";
import { CreatorCard } from "../../../../components/studio/Creator";
import InviteModal from "../../../../components/studio/InviteModal";
import { Button, Check, Empty, Field, Input, Loading, Notice, PageHeader, Select } from "../../../../components/studio/ui";
import { useApi, useOptions } from "../../../../lib/hooks";

const BLANK = { q: "", niche: "", platform: "", format: "", language: "", state: "", city: "", equipment: "", minFollowers: "", maxRate: "", available: true };
export default function Discover() {
  const options = useOptions();
  const [filters, setFilters] = useState(BLANK);
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(null);
  const [sent, setSent] = useState("");
  const query = useDeferredValue(new URLSearchParams(Object.entries({ ...filters, page }).filter(([, value]) => value).map(([key, value]) => [key, String(value)])).toString());
  const { data, error } = useApi(`/creators?${query}`);
  const set = (key) => (value) => { setPage(1); setFilters((old) => ({ ...old, [key]: value })); };
  if (!options) return <Loading />;
  const pick = (key, label, list) => <Field label={label}><Select placeholder="Any" options={list} value={filters[key]} onValue={set(key)} /></Field>;
  return (
    <>
      <PageHeader title="Find creators" description="Every creator here has been reviewed by Spacebar." />
      <div className="mb-6 space-y-4 rounded-2xl bg-studio-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search"><Input type="search" placeholder="Name or keyword" maxLength={100} value={filters.q} onValue={set("q")} /></Field>
          {pick("niche", "Niche", Object.keys(options.niches))}{pick("platform", "Platform", options.platforms)}{pick("format", "Content", options.contentFormats)}
        </div>
        <details>
          <summary className="w-fit cursor-pointer text-sm font-medium text-white/70 hover:text-white">More filters</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="City"><Input value={filters.city} onValue={set("city")} /></Field>
            {pick("state", "State", options.states)}{pick("language", "Language", options.languages)}{pick("equipment", "Equipment", [...options.equipment, ...options.software])}
            <Field label="Minimum followers"><Input type="number" min={0} value={filters.minFollowers} onValue={set("minFollowers")} /></Field>
            <Field label="Has a rate up to (₹)"><Input type="number" min={0} value={filters.maxRate} onValue={set("maxRate")} /></Field>
          </div>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-3"><Check label="Available now" value={filters.available} onValue={set("available")} /><Button small variant="quiet" onClick={() => { setFilters(BLANK); setPage(1); }}>Clear filters</Button></div>
      </div>
      {sent && <div className="mb-5"><Notice tone="good">{sent}</Notice></div>}
      {error ? <Notice>{error}</Notice> : !data ? <Loading label="Searching…" /> : !data.creators.length ? <Empty title="No creators match these filters">Try removing a filter or two.</Empty> : (
        <>
          <p className="mb-4 text-sm text-white/60">{data.total} {data.total === 1 ? "creator" : "creators"}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.creators.map((creator) => <CreatorCard key={creator.id} creator={creator} href={`/creators/${creator.id}`}><Button small disabled={!creator.available} onClick={() => { setSent(""); setInviting(creator); }}>Invite to campaign</Button></CreatorCard>)}</div>
          {data.pages > 1 && <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-sm"><Button small variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="tabular-nums">Page {page} of {data.pages}</span><Button small variant="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</Button></nav>}
        </>
      )}
      {inviting && <InviteModal creator={inviting} onClose={() => setInviting(null)} onDone={() => { setSent(`Invitation sent to ${inviting.name}.`); setInviting(null); }} />}
    </>
  );
}
