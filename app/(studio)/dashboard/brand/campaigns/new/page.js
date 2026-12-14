"use client";
import CampaignForm from "../../../../../components/studio/CampaignForm";
import { Loading } from "../../../../../components/studio/ui";
import { useOptions } from "../../../../../lib/hooks";

export default function NewCampaign() {
  const options = useOptions();
  return options ? <CampaignForm options={options} feePercent={0} /> : <Loading />;
}
