"use client";
import CampaignList from "../../../../components/studio/CampaignList";
import { ButtonLink, Empty, Loading, Notice, PageHeader } from "../../../../components/studio/ui";
import { useApi } from "../../../../lib/hooks";

export default function Campaigns() {
  const { data, error } = useApi("/campaigns");
  return (
    <>
      <PageHeader title="Campaigns"><ButtonLink href="/dashboard/brand/campaigns/new">Create campaign</ButtonLink></PageHeader>
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : data.campaigns.length ? <CampaignList campaigns={data.campaigns} base="/dashboard/brand/campaigns" /> : <Empty title="No campaigns yet">Each campaign has its own brief, budget and creator matches.</Empty>}
    </>
  );
}
