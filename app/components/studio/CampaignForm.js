"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../lib/api";
import { useAction } from "../../lib/hooks";
import Brief from "./Brief";
import { Button, Card, Check, Chips, Field, Input, ListInput, Notice, PageHeader, Select, Textarea, money } from "./ui";

const STEPS = ["Campaign", "Audience", "Creators", "Budget & timeline", "Brief", "Review"];
const KEYS = {
  1: ["title", "objective", "productName"],
  2: ["niche", "subcategories", "audienceAgeMin", "audienceAgeMax", "audienceGender", "audienceInterests", "languages", "city", "state", "locationRequired"],
  3: ["platform", "contentFormats", "creatorCount", "followersMin", "followersMax"],
  4: ["totalBudget", "creatorBudget", "metaAdSpend", "startDate", "deadline"],
  5: ["productDetails", "deliverables", "instructions", "referenceLinks", "usageRights", "revisions", "shippingRequired", "exclusivity", "expectedOutcome"],
};
const BLANK = {
  title: "", objective: "", productName: "", niche: "", subcategories: [], audienceGender: "any", audienceInterests: [], languages: [], city: "", state: "", locationRequired: false,
  platform: "", contentFormats: [], creatorCount: 1, productDetails: "", deliverables: [], instructions: "", referenceLinks: [], usageRights: "organic", revisions: 1, shippingRequired: false, exclusivity: "", expectedOutcome: "", missing: [],
};

export default function CampaignForm({ campaign, options, feePercent, initialStep = 1 }) {
  const router = useRouter();
  const [saved, setSaved] = useState(campaign || BLANK);
  const [form, setForm] = useState(campaign || BLANK);
  const [step, setStep] = useState(initialStep);
  const { busy, error, run } = useAction();
  const ai = useAction();
  const set = (key) => (value) => setForm((old) => ({ ...old, [key]: value }));
  const fee = form.totalBudget ? Math.round((form.totalBudget * feePercent) / 100) : 0;
  const maxCreatorBudget = form.totalBudget ? form.totalBudget - fee : 0;

  const save = (next) => run(async () => {
    const body = Object.fromEntries(KEYS[step].map((key) => [key, form[key] ?? null]));
    if (body.deliverables) body.deliverables = body.deliverables.filter((d) => d.format).map((d) => ({ ...d, quantity: Number(d.quantity) }));
    if (!campaign) {
      const created = (await api("/campaigns", { method: "POST", body })).campaign;
      return router.replace(`/dashboard/brand/campaigns/${created.id}/edit?step=2`);
    }
    const updated = (await api(`/campaigns/${campaign.id}`, { method: "PATCH", body })).campaign;
    setSaved(updated);
    setForm(updated);
    if (next) { setStep(next); window.scrollTo({ top: 0 }); } else router.push(`/dashboard/brand/campaigns/${campaign.id}`);
  });
  const submit = () => run(async () => { await api(`/campaigns/${campaign.id}/submit`, { method: "POST" }); router.push(`/dashboard/brand/campaigns/${campaign.id}`); });
  const draftBrief = () => ai.run(async () => { const result = await api("/ai/campaign-brief", { method: "POST", body: form }); setForm((old) => ({ ...old, ...result })); });
  const setDeliverable = (index, changes) => set("deliverables")(form.deliverables.map((d, i) => (i === index ? { ...d, ...changes } : d)));
  const two = "grid gap-5 sm:grid-cols-2";

  return (
    <>
      <PageHeader title={form.title || "New campaign"} description="Save as you go. Spacebar reviews each campaign before matching creators." />
      {saved.reviewNote && <div className="mb-5"><Notice tone="warn"><strong className="font-semibold">Spacebar asked for changes:</strong> {saved.reviewNote}</Notice></div>}
      <ol className="mb-6 flex gap-2 overflow-x-auto scrollbar-hide">
        {STEPS.map((name, i) => <li key={name}><button type="button" disabled={!campaign} aria-current={step === i + 1 ? "step" : undefined} onClick={() => { setForm(saved); setStep(i + 1); }} className="min-h-9 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-medium text-white/60 hover:text-white disabled:cursor-default disabled:hover:text-white/60 aria-[current=step]:bg-white/10 aria-[current=step]:text-white">{i + 1}. {name}</button></li>)}
      </ol>
      {step === 1 && <Card title="What are you promoting?" className="space-y-5">
        <Field label="Campaign name" required><Input maxLength={160} value={form.title} onValue={set("title")} /></Field>
        <div className={two}><Field label="Product or service" required><Input maxLength={160} value={form.productName} onValue={set("productName")} /></Field><Field label="Objective" required><Select options={options.objectives} value={form.objective} onValue={set("objective")} /></Field></div>
      </Card>}
      {step === 2 && <Card title="Who should this reach?" className="space-y-6">
        <Field label="Niche" required hint="Only creators who cover this niche are matched."><Select options={Object.keys(options.niches)} value={form.niche} onValue={(niche) => setForm((old) => ({ ...old, niche, subcategories: [] }))} /></Field>
        {form.niche && <Chips label="Subcategories" options={options.niches[form.niche]} value={form.subcategories} onValue={set("subcategories")} />}
        <div className="grid gap-5 sm:grid-cols-3"><Field label="Audience age from"><Input type="number" min={13} max={100} value={form.audienceAgeMin} onValue={set("audienceAgeMin")} /></Field><Field label="to"><Input type="number" min={13} max={100} value={form.audienceAgeMax} onValue={set("audienceAgeMax")} /></Field><Field label="Gender, if relevant"><Select placeholder={null} options={{ any: "Any", female: "Women", male: "Men" }} value={form.audienceGender} onValue={set("audienceGender")} /></Field></div>
        <Field label="Audience interests" hint="Separate with commas."><ListInput value={form.audienceInterests} onValue={set("audienceInterests")} /></Field>
        <Chips label="Content languages" options={options.languages} value={form.languages} onValue={set("languages")} />
        <div className={two}><Field label="Creator city"><Input maxLength={80} value={form.city} onValue={set("city")} /></Field><Field label="Creator state"><Select placeholder="Anywhere" options={options.states} value={form.state} onValue={set("state")} /></Field></div>
        <Check label="Creators must be in this location" hint="Otherwise location only affects the ranking." value={form.locationRequired} onValue={set("locationRequired")} />
      </Card>}
      {step === 3 && <Card title="Which creators do you need?" className="space-y-6">
        <div className={two}><Field label="Platform" required><Select options={options.platforms} value={form.platform} onValue={set("platform")} /></Field><Field label="Number of creators" required><Input type="number" min={1} max={500} value={form.creatorCount} onValue={set("creatorCount")} /></Field></div>
        <Chips label="Content formats" required options={options.contentFormats} value={form.contentFormats} onValue={set("contentFormats")} />
        <div className={two}><Field label="Minimum followers"><Input type="number" min={0} value={form.followersMin} onValue={set("followersMin")} /></Field><Field label="Maximum followers"><Input type="number" min={0} value={form.followersMax} onValue={set("followersMax")} /></Field></div>
      </Card>}
      {step === 4 && <Card title="Budget and timeline" className="space-y-6">
        <div className={two}>
          <Field label="Total campaign budget (₹)" required><Input type="number" min={1} value={form.totalBudget} onValue={(value) => setForm((old) => ({ ...old, totalBudget: value, creatorBudget: value ? value - Math.round((value * feePercent) / 100) : "" }))} /></Field>
          <Field label="Creator budget (₹)" required hint={form.totalBudget ? `Up to ${money(maxCreatorBudget)}, shared across all creators.` : "Shared across all creators."}><Input type="number" min={1} max={maxCreatorBudget || undefined} value={form.creatorBudget} onValue={set("creatorBudget")} /></Field>
        </div>
        {form.totalBudget > 0 && <dl className="max-w-md divide-y divide-white/10 text-sm">{[["Creator budget", form.creatorBudget], [`Spacebar service fee (${feePercent}%)`, fee], ["Left over for other costs", Math.max(0, maxCreatorBudget - (form.creatorBudget || 0))], ["Total", form.totalBudget]].map(([name, value]) => <div key={name} className="flex justify-between py-2 last:font-semibold"><dt className="text-white/70">{name}</dt><dd className="tabular-nums">{money(value || 0)}</dd></div>)}</dl>}
        <div className={two}><Field label="Start date" required><Input type="date" value={form.startDate} onValue={set("startDate")} /></Field><Field label="Deadline" required><Input type="date" min={form.startDate || undefined} value={form.deadline} onValue={set("deadline")} /></Field></div>
        <Field label="Planned Meta ad spend (₹, optional)" hint="Separate from this budget. It helps us understand how the content will be used." className="max-w-sm"><Input type="number" min={0} value={form.metaAdSpend} onValue={set("metaAdSpend")} /></Field>
      </Card>}
      {step === 5 && <Card title="The brief" className="space-y-6">
        {options.ai && <div className="space-y-2"><Button small variant="secondary" disabled={ai.busy || !form.productName} onClick={draftBrief}>{ai.busy ? "Drafting…" : "Draft with AI"}</Button><p className="text-xs text-white/55">Fills in product details, instructions and expected outcome. Check everything before you submit.</p><Notice>{ai.error}</Notice></div>}
        <Field label="Product details" required><Textarea rows={5} maxLength={4000} value={form.productDetails} onValue={set("productDetails")} /></Field>
        <fieldset className="space-y-3"><legend className="mb-2 text-sm font-medium">Deliverables per creator <span className="text-blue-300">*</span></legend>
          {form.deliverables.map((d, i) => <div key={i} className="flex gap-2"><span className="w-20 shrink-0"><Input aria-label="Quantity" type="number" min={1} max={50} value={d.quantity} onValue={(quantity) => setDeliverable(i, { quantity })} /></span><Select aria-label="Format" options={options.contentFormats} value={d.format} onValue={(format) => setDeliverable(i, { format })} /><Button variant="quiet" onClick={() => set("deliverables")(form.deliverables.filter((_, n) => n !== i))}>Remove</Button></div>)}
          <Button small variant="secondary" disabled={form.deliverables.length >= 10} onClick={() => set("deliverables")([...form.deliverables, { format: form.contentFormats[form.deliverables.length] || "", quantity: 1 }])}>Add deliverable</Button>
        </fieldset>
        <Field label="Creative instructions"><Textarea rows={5} maxLength={4000} value={form.instructions} onValue={set("instructions")} /></Field>
        <Field label="Reference links" hint="Separate with commas."><ListInput value={form.referenceLinks} onValue={set("referenceLinks")} /></Field>
        <div className={two}><Field label="Content usage rights"><Select placeholder={null} options={options.usageRights} value={form.usageRights} onValue={set("usageRights")} /></Field><Field label="Revisions included per deliverable"><Input type="number" min={0} max={10} value={form.revisions} onValue={set("revisions")} /></Field></div>
        <Field label="Exclusivity" hint="For example: no competing skincare brands for 30 days."><Input maxLength={300} value={form.exclusivity} onValue={set("exclusivity")} /></Field>
        <Field label="Expected outcome"><Input maxLength={500} value={form.expectedOutcome} onValue={set("expectedOutcome")} /></Field>
        <Check label="We will ship the product to creators" value={form.shippingRequired} onValue={set("shippingRequired")} />
      </Card>}
      {step === 6 && <div className="space-y-5">
        {saved.missing.length > 0 && <Card title="Still needed"><ul className="space-y-2">{saved.missing.map((m) => <li key={m.label} className="flex items-center justify-between gap-4 text-sm"><span>{m.label}</span><Button small variant="secondary" onClick={() => setStep(m.step)}>Add</Button></li>)}</ul></Card>}
        <Card title="What creators will see"><Brief campaign={saved} /></Card>
        <Card title="Private to you and Spacebar"><p className="text-sm leading-6 text-white/70">Total budget {money(saved.totalBudget)} · creator budget {money(saved.creatorBudget)} · service fee {money(saved.serviceFee)}</p></Card>
      </div>}
      <div className="mt-5 space-y-3">
        <Notice>{error}</Notice>
        <div className="flex flex-wrap gap-3">
          {step < 6 ? <><Button disabled={busy || !form.title.trim()} onClick={() => save(step + 1)}>{busy ? "Saving…" : "Save and continue"}</Button>{campaign && <Button variant="secondary" disabled={busy} onClick={() => save()}>Save and exit</Button>}</> : <Button disabled={busy || saved.missing.length > 0} onClick={submit}>{busy ? "Submitting…" : "Submit for approval"}</Button>}
        </div>
      </div>
    </>
  );
}
