"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import { useAction, useApi } from "../../lib/hooks";
import { Button, Field, Input, Loading, Modal, Notice, Select, Textarea, money } from "./ui";

const OPEN = ["published", "matching", "creators_invited", "creator_accepted", "in_progress"];
// Invite from a campaign (campaign given) or from discovery (pick a campaign first).
export default function InviteModal({ creator, campaign, onClose, onDone }) {
  const { data, error: loadError } = useApi(campaign ? null : "/campaigns");
  const [campaignId, setCampaignId] = useState(campaign?.id || "");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const { busy, error, run } = useAction();
  const open = data?.campaigns.filter((c) => OPEN.includes(c.status)) || [];
  const chosen = campaign || open.find((c) => c.id === campaignId);
  const send = (event) => {
    event.preventDefault();
    run(async () => onDone(await api(`/campaigns/${campaignId}/invitations`, { method: "POST", body: { creatorId: creator.id, message, offeredAmount: amount || null } })));
  };
  return (
    <Modal title={`Invite ${creator.name}`} onClose={onClose}>
      {!campaign && !data && !loadError ? <Loading /> : !campaign && !open.length ? <Notice tone="info">{loadError || "You need an approved campaign before you can invite creators."}</Notice> : (
        <form onSubmit={send} className="space-y-5">
          {!campaign && <Field label="Campaign" required><Select required options={Object.fromEntries(open.map((c) => [c.id, c.title]))} value={campaignId} onValue={setCampaignId} /></Field>}
          <Field label="Your offer (₹, optional)" hint={chosen ? `${money(chosen.creatorBudget - chosen.committed)} of your creator budget is still uncommitted. Leave blank to ask for a quotation.` : "Leave blank to ask for a quotation."}><Input type="number" min={1} value={amount} onValue={setAmount} /></Field>
          <Field label="Message"><Textarea maxLength={1000} value={message} onValue={setMessage} placeholder="Say why their work suits this campaign." /></Field>
          <Notice>{error}</Notice>
          <Button type="submit" disabled={busy || !campaignId}>{busy ? "Sending…" : amount ? "Send invitation" : "Invite and request quotation"}</Button>
        </form>
      )}
    </Modal>
  );
}
