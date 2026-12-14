// Where a campaign or collaboration stands, as a row of steps.
const CAMPAIGN = { steps: ["Brief", "Review", "Matching", "Invited", "In progress", "Done"], at: { draft: 0, submitted: 1, published: 2, matching: 2, creators_invited: 3, creator_accepted: 4, in_progress: 4, completed: 6 } };
const COLLABORATION = { steps: ["Terms", "Content", "Approval", "Done"], at: { negotiating: 0, active: 1, revision_requested: 1, submitted: 2, approved: 3, completed: 4 } };

export default function Progress({ kind = "campaign", status, className = "" }) {
  const { steps, at } = kind === "campaign" ? CAMPAIGN : COLLABORATION;
  const now = at[status];
  if (now == null) return null; // Cancelled or disputed: the badge says so.
  const label = now >= steps.length ? "All steps done" : `Step ${now + 1} of ${steps.length}: ${steps[now]}`;
  return (
    <span className={`block ${className}`}>
      <span role="img" aria-label={label} className="flex gap-1">{steps.map((step, i) => <span key={step} className={`h-1.5 flex-1 rounded-full ${i < now ? "bg-accent-blue" : i === now ? "bg-accent-blue/50" : "bg-white/10"}`} />)}</span>
      <span aria-hidden="true" className="mt-1.5 block text-xs text-white/60">{label}</span>
    </span>
  );
}
export function Meter({ label, value, max, text }) {
  const share = max ? Math.min(100, (100 * value) / max) : 0;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm"><span className="text-white/80">{label}</span><span className="shrink-0 font-semibold tabular-nums">{text}</span></div>
      <div role="progressbar" aria-label={label} aria-valuenow={Math.min(value, max)} aria-valuemin={0} aria-valuemax={max} aria-valuetext={text} className="h-2 overflow-hidden rounded-full bg-accent-blue/15"><div className="h-full rounded-full bg-accent-blue" style={{ width: `${share}%` }} /></div>
    </div>
  );
}
