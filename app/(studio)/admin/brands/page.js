"use client";
import Table from "../../../components/studio/Table";
import { Badge, Loading, Notice, PageHeader, day } from "../../../components/studio/ui";
import { useApi } from "../../../lib/hooks";

export default function AdminBrands() {
  const { data, error } = useApi("/admin/brands");
  return (
    <>
      <PageHeader title="Brands" />
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : <Table empty="No brands yet" rows={data.brands} columns={[
        ["Brand", (b) => <><span className="font-medium">{b.brand_name}</span><span className="block text-xs text-white/55">{b.industry}</span></>],
        ["Contact", (b) => <>{b.contact_name || "—"}<span className="block text-xs text-white/55">{b.email}</span><span className="block text-xs text-white/55">{b.phone}</span></>],
        ["Website", (b) => (b.website ? <a href={b.website} target="_blank" rel="noreferrer noopener" className="text-blue-300 hover:underline">{b.website.replace(/^https?:\/\/|\/$/g, "")}</a> : "—")],
        ["Location", (b) => [b.city, b.state].filter(Boolean).join(", ") || "—"],
        ["Campaigns", (b) => b.campaigns], ["Joined", (b) => day(b.created_at)], ["Access", (b) => <Badge status={b.status} tone={b.status === "active" ? "good" : "bad"}>{b.status === "active" ? "Active" : "Blocked"}</Badge>],
      ]} />}
    </>
  );
}
