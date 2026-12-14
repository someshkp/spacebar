"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Navbar from "../../components/Navbar";
import { CreatorProfile } from "../../components/studio/Creator";
import InviteModal from "../../components/studio/InviteModal";
import { Button, ButtonLink, Empty, Loading, Notice } from "../../components/studio/ui";
import { useApi, useUser } from "../../lib/hooks";

export default function PublicCreator() {
  const { id } = useParams();
  const user = useUser();
  const { data, error } = useApi(`/creators/${id}`, { anonymous: true });
  const [inviting, setInviting] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/creators" className="text-sm text-white/60 hover:text-white">← All creators</Link>
          {data && user?.role === "business" && <Button disabled={!data.creator.available || sent} onClick={() => setInviting(true)}>{sent ? "Invitation sent" : "Invite to campaign"}</Button>}
          {data && user === null && <ButtonLink href="/account?mode=signup&type=business">Work with {data.creator.name.split(" ")[0]}</ButtonLink>}
        </div>
        {error ? (error === "Creator not found." || /Invalid/.test(error) ? <Empty title="This profile is not available">The creator may have paused or removed it.</Empty> : <Notice>{error}</Notice>) : !data ? <Loading /> : <CreatorProfile creator={data.creator} reviews={data.reviews} />}
        {inviting && <InviteModal creator={data.creator} onClose={() => setInviting(false)} onDone={() => { setInviting(false); setSent(true); }} />}
      </main>
    </div>
  );
}
