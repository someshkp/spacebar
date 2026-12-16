"use client";
import { useState } from "react";
import Table from "../../../components/studio/Table";
import { Badge, Button, Input, Loading, Notice, PageHeader, Stats, Tabs } from "../../../components/studio/ui";
import { useApi } from "../../../lib/hooks";

const when = (value) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", second: "2-digit" });
const ms = (value) => (value == null ? "—" : value < 1000 ? `${value} ms` : `${(value / 1000).toFixed(1)} s`);
const LEVEL = { error: ["bad", "Error"], warn: ["warn", "Warning"], info: ["info", "Info"] };

function What({ entry }) {
  return (
    <>
      <p className="font-medium">{[entry.method, entry.route].filter(Boolean).join(" ") || entry.event}</p>
      {entry.message && <p className="mt-1 text-white/65">{entry.message}</p>}
      {entry.stack && <details className="mt-2"><summary className="cursor-pointer text-xs text-blue-300">Technical details</summary><pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-3 text-xs leading-5 text-white/70">{entry.stack}</pre></details>}
    </>
  );
}

export default function Logs() {
  const [level, setLevel] = useState("problems");
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const { data, error, reload } = useApi(`/admin/logs?${new URLSearchParams({ level, q: query })}`);
  const { summary, routes, entries } = data || {};
  return (
    <>
      <PageHeader title="System logs" description="What the website and API have been doing. Entries are kept for 14 days.">
        <Button variant="secondary" onClick={reload}>Refresh</Button>
      </PageHeader>
      <Tabs label="Show" value={level} onValue={setLevel} tabs={[["problems", "Problems"], ["error", "Errors only"], ["all", "All activity"]]} />
      <form onSubmit={(event) => { event.preventDefault(); setQuery(text.trim()); }} className="mb-6 flex max-w-xl gap-2">
        <Input aria-label="Search logs" placeholder="Reference, page, status or message" maxLength={100} value={text} onValue={setText} />
        <Button type="submit" variant="secondary">Search</Button>
      </form>
      {error && <div className="mb-6"><Notice>{error}</Notice></div>}
      {!data ? !error && <Loading /> : (
        <div className="space-y-8">
          <Stats items={[
            ["Requests", summary.requests, "Last 24 hours"],
            ["API errors", summary.api_errors, "Last 24 hours"],
            ["Website errors", summary.web_errors, "Last 24 hours"],
            ["Response time", ms(summary.p95), "95% of requests are faster than this"],
          ]} />
          <section>
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Latest entries</h2>
            <Table empty={query ? "No entries match your search" : level === "all" ? "Nothing recorded yet" : "No problems recorded"} rows={entries} columns={[
              ["When", (l) => <span className="whitespace-nowrap">{when(l.created_at)}</span>],
              ["Level", (l) => <Badge tone={LEVEL[l.level][0]}>{LEVEL[l.level][1]}</Badge>],
              ["What happened", (l) => <What entry={l} />],
              ["Status", (l) => l.status || "—"],
              ["Time taken", (l) => ms(l.duration_ms)],
              ["Account", (l) => l.account || "—"],
              ["Reference", (l) => <span className="font-mono text-xs">{l.request_id || "—"}</span>],
            ]} />
          </section>
          <section>
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Needs attention first</h2>
            <p className="-mt-2 mb-4 text-sm text-white/60">API addresses with the most errors, then the slowest, over the last 24 hours.</p>
            <Table empty="No requests in the last 24 hours" rows={routes} columns={[["Address", (r) => r.id], ["Requests", (r) => r.requests], ["Errors", (r) => r.errors], ["Response time", (r) => ms(r.p95)]]} />
          </section>
        </div>
      )}
    </>
  );
}
