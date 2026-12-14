"use client";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import CampaignForm from "../../../../../../components/studio/CampaignForm";
import { ButtonLink, Empty, Loading, Notice } from "../../../../../../components/studio/ui";
import { useApi, useOptions } from "../../../../../../lib/hooks";

function Edit() {
  const { id } = useParams();
  const step = Number(useSearchParams().get("step"));
  const { data, error } = useApi(`/campaigns/${id}`);
  const options = useOptions();
  if (error) return <Notice>{error}</Notice>;
  if (!data || !options) return <Loading />;
  if (data.campaign.status !== "draft") return <Empty title="This campaign can no longer be edited" action={<ButtonLink href={`/dashboard/brand/campaigns/${id}`}>Open campaign</ButtonLink>}>Only drafts can be changed.</Empty>;
  return <CampaignForm campaign={data.campaign} options={options} feePercent={data.feePercent} initialStep={step >= 1 && step <= 6 ? step : 1} />;
}
export default function EditCampaign() {
  return <Suspense fallback={<Loading />}><Edit /></Suspense>;
}
