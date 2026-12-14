"use client";
import CampaignList from "../../../components/studio/CampaignList";
import { Empty, Loading, Notice, PageHeader } from "../../../components/studio/ui";
import { useApi } from "../../../lib/hooks";

export default function AdminCampaigns() {
  const { data, error } = useApi("/admin/campaigns");
  return (
    <>
      <PageHeader title="Campaigns" description="Submitted campaigns come first. Approving one runs matching straight away." />
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : data.campaigns.length ? <CampaignList showBrand campaigns={data.campaigns} base="/admin/campaigns" /> : <Empty title="No campaigns submitted yet" />}
    </>
  );
}
