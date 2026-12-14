"use client";
import { useState } from "react";
import PhoneVerify from "../../../components/studio/PhoneVerify";
import { Avatar, Button, ButtonLink, Card, Field, Input, Loading, Notice, PageHeader, Select, Textarea, UploadButton } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi, useOptions } from "../../../lib/hooks";

const KEYS = ["brandName", "contactName", "website", "industry", "description", "city", "state"];
function BrandForm({ profile, options, setProfile, reload }) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  const set = (key) => (value) => { setSaved(false); setForm((old) => ({ ...old, [key]: value })); };
  const save = (event) => {
    event.preventDefault();
    run(async () => {
      setProfile((await api("/brand/profile", { method: "PATCH", body: Object.fromEntries(KEYS.map((key) => [key, form[key]])) })).profile);
      setSaved(true);
    });
  };
  return (
    <>
      <PageHeader title="Brand profile" description="Creators see your brand name, logo, industry, website and description when you invite them. Your contact details stay private." />
      {profile.missing.length > 0 && <div className="mb-5"><Notice tone="info">Before you can submit a campaign, add: {profile.missing.join(", ")}.</Notice></div>}
      <form onSubmit={save} className="space-y-5">
        <Card title="Company" className="space-y-5">
          <div className="flex items-center gap-4"><Avatar src={profile.logoUrl} name={form.brandName} size="h-16 w-16" /><UploadButton purpose="logo" accept="image/jpeg,image/png,image/webp" onFile={async (file) => setProfile((await api("/brand/profile", { method: "PATCH", body: { logoFileId: file.id } })).profile)}>{profile.logoUrl ? "Change logo" : "Add brand logo"}</UploadButton></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Brand name" required><Input required maxLength={120} autoComplete="organization" value={form.brandName} onValue={set("brandName")} /></Field>
            <Field label="Website"><Input placeholder="yourbrand.com" value={form.website} onValue={set("website")} /></Field>
            <Field label="Industry" required><Select options={options.industries} value={form.industry} onValue={set("industry")} /></Field>
            <Field label="Contact person" required><Input maxLength={120} autoComplete="name" value={form.contactName} onValue={set("contactName")} /></Field>
            <Field label="City" required><Input maxLength={80} value={form.city} onValue={set("city")} /></Field>
            <Field label="State" required><Select options={options.states} value={form.state} onValue={set("state")} /></Field>
          </div>
          <Field label="About your company" required><Textarea maxLength={1500} value={form.description} onValue={set("description")} /></Field>
        </Card>
        <Card title="Contact" className="space-y-5">
          <Field label="Work email" hint="Private"><Input disabled value={profile.email} onValue={() => {}} /></Field>
          <PhoneVerify phone={profile.phone} verified={profile.phoneVerified} required={options.phoneVerification} onChange={reload} />
        </Card>
        <Notice>{error}</Notice>
        {saved && <Notice tone="good">Saved.</Notice>}
        <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</Button>{!profile.missing.length && <ButtonLink variant="secondary" href="/dashboard/brand/campaigns/new">Create a campaign</ButtonLink>}</div>
      </form>
    </>
  );
}
export default function BrandOnboarding() {
  const { data, error, setData, reload } = useApi("/brand/profile");
  const options = useOptions();
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data || !options) return <Loading />;
  return <BrandForm profile={data.profile} options={options} setProfile={(profile) => setData({ profile })} reload={reload} />;
}
