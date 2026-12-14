"use client";
import Link from "next/link";
import { useState } from "react";
import PhoneVerify from "../../../components/studio/PhoneVerify";
import Portfolio from "../../../components/studio/Portfolio";
import { CreatorProfile } from "../../../components/studio/Creator";
import { Avatar, Badge, Button, ButtonLink, Card, Check, Chips, Field, Input, ListInput, Loading, Notice, PageHeader, Select, Textarea, UploadButton } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi, useOptions } from "../../../lib/hooks";

const SECTIONS = ["Personal profile", "Creator identity", "Portfolio & production", "Collaboration preferences", "Review"];
// The fields each section saves.
const KEYS = {
  1: ["firstName", "lastName", "username"],
  2: ["niches", "experienceLevel", "bio", "contentStyle", "languages", "city", "state", "pinCode", "socials", "brandsWorked"],
  3: ["capabilities", "equipment", "software", "equipmentPublic", "studioAccess", "travelAvailable", "turnaroundDays"],
  4: ["collabTypes", "rates", "ratesPublic", "ratesNegotiable", "ratesDiscuss", "available", "acceptsSamples", "sizes"],
};

function Niches({ value, onValue, options }) {
  const update = (index, changes) => onValue(value.map((n, i) => (i === index ? { ...n, ...changes } : n)));
  const unused = (current) => Object.keys(options.niches).filter((n) => n === current || !value.some((v) => v.niche === n));
  return (
    <div className="space-y-4">
      {value.map((n, index) => (
        <div key={index} className="space-y-4 rounded-xl border border-white/10 p-4">
          <div className="flex items-end gap-3">
            <Field className="flex-1" label={n.primary ? "Primary niche" : "Additional niche"} required={n.primary}><Select options={unused(n.niche)} value={n.niche} onValue={(niche) => update(index, { niche, subcategories: [] })} /></Field>
            {!n.primary && <Button variant="quiet" onClick={() => onValue(value.filter((_, i) => i !== index))}>Remove</Button>}
          </div>
          {n.niche && <Chips label="Subcategories" options={options.niches[n.niche]} value={n.subcategories} onValue={(subcategories) => update(index, { subcategories })} />}
        </div>
      ))}
      {value.length < 4 && value[0]?.niche && <Button small variant="secondary" onClick={() => onValue([...value, { niche: "", subcategories: [], primary: false }])}>Add another niche</Button>}
    </div>
  );
}
function Socials({ value, onValue, options }) {
  const update = (index, changes) => onValue(value.map((s, i) => (i === index ? { ...s, ...changes } : s)));
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium">Social accounts <span className="text-blue-300">*</span></legend>
      {value.map((s, index) => (
        <div key={index} className="grid grid-cols-2 gap-2 sm:grid-cols-[10rem_1fr_9rem_auto]">
          <Select aria-label="Platform" placeholder="Platform" options={options.platforms.filter((p) => p === s.platform || !value.some((v) => v.platform === p))} value={s.platform} onValue={(platform) => update(index, { platform })} />
          <Input aria-label="Handle" placeholder="@handle" maxLength={120} value={s.handle} onValue={(handle) => update(index, { handle })} />
          <Input aria-label="Followers" placeholder="Followers" type="number" min={0} value={s.followers} onValue={(followers) => update(index, { followers })} />
          <Button variant="quiet" onClick={() => onValue(value.filter((_, i) => i !== index))}>Remove</Button>
        </div>
      ))}
      <Button small variant="secondary" onClick={() => onValue([...value, { platform: "", handle: "", followers: "" }])}>Add account</Button>
    </fieldset>
  );
}

function Onboarding({ profile, options, setProfile, reload }) {
  const [section, setSection] = useState(() => (["registered", "incomplete"].includes(profile.status) ? profile.missing[0]?.section || 5 : 1));
  const [form, setForm] = useState(() => ({
    ...profile,
    niches: profile.niches.length ? profile.niches : [{ niche: "", subcategories: [], primary: true }],
    socials: profile.socials.length ? profile.socials : [{ platform: "Instagram", handle: "", followers: "" }],
    rates: Object.fromEntries(profile.rates.map((r) => [r.service, r.amount])),
  }));
  const [terms, setTerms] = useState(false);
  const [saved, setSaved] = useState(false);
  const { busy, error, run, setError } = useAction();
  const ai = useAction();
  const set = (key) => (value) => { setSaved(false); setForm((old) => ({ ...old, [key]: value })); };
  const go = (next) => { setError(""); setSaved(false); setSection(next); window.scrollTo({ top: 0 }); };
  const draft = ["registered", "incomplete"].includes(profile.status);

  const save = (next) => run(async () => {
    const body = Object.fromEntries(KEYS[section].map((key) => [key, form[key]]));
    if (body.niches) body.niches = body.niches.filter((n) => n.niche);
    if (body.socials) body.socials = body.socials.filter((s) => s.handle.trim()).map((s) => ({ ...s, followers: Number(s.followers) || 0 }));
    if (body.rates) body.rates = Object.entries(body.rates).filter(([, amount]) => amount).map(([service, amount]) => ({ service, amount: Number(amount) }));
    if (section === 1 && !body.username) delete body.username;
    setProfile((await api("/creator/profile", { method: "PATCH", body })).profile);
    if (next) go(next);
    else setSaved(true);
  });
  const submit = () => run(async () => { setProfile((await api("/creator/submit", { method: "POST", body: { acceptTerms: terms } })).profile); window.scrollTo({ top: 0 }); });
  const writeBio = () => ai.run(async () => set("bio")((await api("/ai/bio", { method: "POST", body: { ...form, niches: form.niches.map((n) => n.niche).filter(Boolean), brandsWorked: form.brandsWorked } })).bio));
  const grid = "grid gap-5 sm:grid-cols-2";

  return (
    <>
      <PageHeader title={draft ? "Set up your creator profile" : "Profile & portfolio"} description={draft ? "Save as you go and come back any time. Brands can find you once Spacebar approves your profile." : "Changes you save here appear on your public profile."}><Badge status={profile.status} /></PageHeader>
      {profile.reviewNote && <div className="mb-6"><Notice tone="warn"><strong className="font-semibold">Spacebar asked for changes:</strong> {profile.reviewNote}</Notice></div>}
      <div className="mb-6">
        <div className="mb-3 flex justify-between text-xs text-white/60"><span>Section {section} of 5</span><span className="tabular-nums">{profile.completion}% complete</span></div>
        <div role="progressbar" aria-label="Profile completion" aria-valuenow={profile.completion} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent-blue transition-[width]" style={{ width: `${profile.completion}%` }} /></div>
        <ol className="mt-4 flex gap-2 overflow-x-auto scrollbar-hide">
          {SECTIONS.map((name, i) => <li key={name}><button type="button" aria-current={section === i + 1 ? "step" : undefined} onClick={() => go(i + 1)} className="min-h-9 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-medium text-white/60 hover:text-white aria-[current=step]:bg-white/10 aria-[current=step]:text-white">{i + 1}. {name}</button></li>)}
        </ol>
      </div>

      {section === 1 && (
        <Card title="Create your profile" className="space-y-5">
          <div className="flex items-center gap-4"><Avatar src={profile.avatarUrl} name={form.firstName} size="h-16 w-16" /><UploadButton purpose="avatar" accept="image/jpeg,image/png,image/webp" onFile={async (file) => setProfile((await api("/creator/profile", { method: "PATCH", body: { avatarFileId: file.id } })).profile)}>{profile.avatarUrl ? "Change photo" : "Add profile photo"}</UploadButton></div>
          <div className={grid}>
            <Field label="First name" required><Input autoComplete="given-name" maxLength={60} value={form.firstName} onValue={set("firstName")} /></Field>
            <Field label="Last name"><Input autoComplete="family-name" maxLength={60} value={form.lastName} onValue={set("lastName")} /></Field>
            <Field label="Username" required hint="3–30 letters, numbers, dots or underscores."><Input maxLength={30} autoCapitalize="none" value={form.username} onValue={(v) => set("username")(v.toLowerCase())} /></Field>
            <Field label="Email" hint="Private"><Input value={profile.email} onValue={() => {}} disabled /></Field>
          </div>
          <PhoneVerify phone={profile.phone} verified={profile.phoneVerified} required={options.phoneVerification} onChange={reload} />
        </Card>
      )}
      {section === 2 && (
        <Card title="Tell us about yourself" className="space-y-6">
          <Niches value={form.niches} onValue={set("niches")} options={options} />
          <div className={grid}>
            <Field label="Experience" required><Select options={options.experienceLevels} value={form.experienceLevel} onValue={set("experienceLevel")} /></Field>
            <Field label="Content style" hint="For example: calm voiceovers, natural light"><Input maxLength={200} value={form.contentStyle} onValue={set("contentStyle")} /></Field>
          </div>
          <div>
            <Field label="Short introduction" required hint={`At least 40 characters. ${form.bio.length}/1000`}><Textarea maxLength={1000} value={form.bio} onValue={set("bio")} /></Field>
            {options.ai && <div className="mt-2 space-y-2"><Button small variant="secondary" disabled={ai.busy || !form.niches[0]?.niche} onClick={writeBio}>{ai.busy ? "Writing…" : form.bio ? "Improve with AI" : "Draft with AI"}</Button><Notice>{ai.error}</Notice></div>}
          </div>
          <Chips label="Languages" required options={options.languages} value={form.languages} onValue={set("languages")} />
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="City" required><Input maxLength={80} value={form.city} onValue={set("city")} /></Field>
            <Field label="State" required><Select options={options.states} value={form.state} onValue={set("state")} /></Field>
            <Field label="PIN code" hint="Private"><Input inputMode="numeric" maxLength={6} value={form.pinCode} onValue={set("pinCode")} /></Field>
          </div>
          <Socials value={form.socials} onValue={set("socials")} options={options} />
          <Field label="Brands you have worked with" hint="Separate names with commas."><ListInput value={form.brandsWorked} onValue={set("brandsWorked")} /></Field>
        </Card>
      )}
      {section === 3 && (
        <div className="space-y-5">
          <Card title="Show your work"><p className="-mt-2 mb-5 text-sm leading-6 text-white/60">Your portfolio matters more to brands than your follower count. Start with your best product videos.</p><Portfolio items={profile.portfolio} options={options} onProfile={setProfile} /></Card>
          <Card title="How you work" className="space-y-6">
            <Chips label="What you can produce" required options={options.contentFormats} value={form.capabilities} onValue={set("capabilities")} />
            <Field label="Typical turnaround (days)" required className="max-w-56"><Input type="number" min={1} max={90} value={form.turnaroundDays} onValue={set("turnaroundDays")} /></Field>
            <div><Check label="I have access to a studio" value={form.studioAccess} onValue={set("studioAccess")} /><Check label="I can travel for shoots" value={form.travelAvailable} onValue={set("travelAvailable")} /></div>
            <Chips label="Equipment (optional)" hint="Never affects your ranking. Brands can use it as a filter." options={options.equipment} value={form.equipment} onValue={set("equipment")} />
            <Chips label="Editing software (optional)" options={options.software} value={form.software} onValue={set("software")} />
            <Check label="Show equipment and software on my public profile" value={form.equipmentPublic} onValue={set("equipmentPublic")} />
          </Card>
        </div>
      )}
      {section === 4 && (
        <Card title="Collaboration preferences" className="space-y-6">
          <Chips label="Open to" required options={options.collabTypes} value={form.collabTypes} onValue={set("collabTypes")} />
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Starting rates (₹)</legend>
            <p className="mb-3 text-xs leading-5 text-white/55">Starting points only. You agree the final price for each campaign.</p>
            <div className="grid gap-4 sm:grid-cols-3">{Object.entries(options.services).map(([key, name]) => <Field key={key} label={name}><Input type="number" min={1} inputMode="numeric" value={form.rates[key]} onValue={(amount) => set("rates")({ ...form.rates, [key]: amount })} /></Field>)}</div>
            <div className="mt-4"><Check label="My rates are negotiable" value={form.ratesNegotiable} onValue={set("ratesNegotiable")} /><Check label="I prefer to discuss rates per campaign" value={form.ratesDiscuss} onValue={set("ratesDiscuss")} /><Check label="Show my rates publicly" hint="If hidden, brands see “Rates on request”." value={form.ratesPublic} onValue={set("ratesPublic")} /></div>
          </fieldset>
          <div><Check label="I am available for campaigns" hint="Turn this off to pause new invitations." value={form.available} onValue={set("available")} /><Check label="I accept product samples" value={form.acceptsSamples} onValue={set("acceptsSamples")} /></div>
          <fieldset><legend className="mb-1 text-sm font-medium">Sizes (optional)</legend><p className="mb-3 text-xs leading-5 text-white/55">Shared only with brands you are collaborating with.</p><div className="grid gap-4 sm:grid-cols-3">{[["top", "Top"], ["bottom", "Bottom"], ["shoe", "Shoe"]].map(([key, name]) => <Field key={key} label={name}><Input maxLength={20} value={form.sizes[key]} onValue={(size) => set("sizes")({ ...form.sizes, [key]: size })} /></Field>)}</div></fieldset>
        </Card>
      )}
      {section === 5 && (
        <div className="space-y-5">
          {profile.status === "approved" && <Notice tone="good">Your profile is live. Brands can find you and invite you to campaigns.</Notice>}
          {["submitted", "under_review"].includes(profile.status) && <Notice tone="info">Your profile is with the Spacebar team. We will notify you when the review is done.</Notice>}
          {draft && (
            <Card title={profile.missing.length ? "Still needed" : "Ready to submit"}>
              {profile.missing.length ? <ul className="space-y-2">{profile.missing.map((m) => <li key={m.label} className="flex items-center justify-between gap-4 text-sm"><span>{m.label}</span><Button small variant="secondary" onClick={() => go(m.section)}>Add</Button></li>)}</ul> : (
                <div className="space-y-4"><Check label="I accept the creator terms" value={terms} onValue={setTerms} /><p className="text-sm"><Link href="/creator-terms" target="_blank" className="text-blue-300 hover:underline">Read the creator terms</Link></p><Button disabled={busy || !terms} onClick={submit}>{busy ? "Submitting…" : "Submit for review"}</Button></div>
              )}
            </Card>
          )}
          <Card title="Public profile preview"><CreatorProfile creator={{ ...profile, rates: profile.ratesPublic ? profile.rates : [], equipment: profile.equipmentPublic ? profile.equipment : [], software: profile.equipmentPublic ? profile.software : [] }} /></Card>
        </div>
      )}

      <div className="mt-5 space-y-3">
        <Notice>{error}</Notice>
        {saved && <Notice tone="good">Saved.</Notice>}
        {section < 5 ? <div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => save(section + 1)}>{busy ? "Saving…" : "Save and continue"}</Button><Button variant="secondary" disabled={busy} onClick={() => save()}>Save</Button></div> : <ButtonLink variant="secondary" href="/dashboard/creator">Go to overview</ButtonLink>}
      </div>
    </>
  );
}

export default function CreatorOnboarding() {
  const { data, error, setData, reload } = useApi("/creator/profile");
  const options = useOptions();
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data || !options) return <Loading />;
  return <Onboarding profile={data.profile} options={options} setProfile={(profile) => setData({ profile })} reload={reload} />;
}
