"use client";
import CollaborationList from "../../components/studio/CollaborationList";
import { Loading, Notice, PageHeader } from "../../components/studio/ui";
import { useApi, useLive, useUser } from "../../lib/hooks";

export default function Collaborations() {
  const user = useUser();
  const { data, error, reload } = useApi("/collaborations");
  useLive(reload);
  return (
    <>
      <PageHeader title="Collaborations" description="One workspace per project, with its messages, agreement, content and approvals." />
      {error ? <Notice>{error}</Notice> : !data ? <Loading /> : <CollaborationList items={data.collaborations} viewer={user?.role} emptyText={user?.role === "business" ? "A workspace opens here when a creator accepts your invitation." : "A workspace opens here when you accept an invitation."} />}
    </>
  );
}
