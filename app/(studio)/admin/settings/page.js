"use client";
import { useState } from "react";
import { Button, Card, Field, Input, Loading, Notice, PageHeader } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi } from "../../../lib/hooks";

function FeeForm({ initial }) {
  const [percent, setPercent] = useState(initial);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); setSaved(false); run(async () => { await api("/admin/settings", { method: "PUT", body: { feePercent: percent } }); setSaved(true); }); }}>
      <Field label="Service fee (% of total campaign budget)" hint="Applies to campaigns saved and agreements accepted from now on. Existing agreements keep their fee." className="max-w-md"><Input type="number" min={0} max={50} required value={percent} onValue={(value) => { setSaved(false); setPercent(value); }} /></Field>
      <Notice>{error}</Notice>{saved && <Notice tone="good">Saved.</Notice>}
      <Button type="submit" disabled={busy}>Save</Button>
    </form>
  );
}
export default function AdminSettings() {
  const { data, error } = useApi("/admin/settings");
  return <><PageHeader title="Settings" />{error ? <Notice>{error}</Notice> : !data ? <Loading /> : <Card><FeeForm initial={data.feePercent} /></Card>}</>;
}
