"use client";
import Table from "../../../components/studio/Table";
import { Loading, Notice, PageHeader, time } from "../../../components/studio/ui";
import { useApi } from "../../../lib/hooks";

export default function AuditLog() {
  const { data, error } = useApi("/admin/audit");
  return (
    <>
      <PageHeader title="Audit log" description="The latest 200 important actions across Spacebar." />
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : <Table empty="Nothing recorded yet" rows={data.entries} columns={[["When", (a) => time(a.created_at)], ["Who", (a) => a.actor || "Deleted account"], ["Action", (a) => a.action], ["Type", (a) => a.entity], ["Detail", (a) => a.detail || "—"]]} />}
    </>
  );
}
