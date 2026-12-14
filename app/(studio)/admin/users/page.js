"use client";
import { useState } from "react";
import Table from "../../../components/studio/Table";
import { Badge, Button, Input, Loading, Modal, Notice, PageHeader, day } from "../../../components/studio/ui";
import { api } from "../../../lib/api";
import { useAction, useApi, useUser } from "../../../lib/hooks";

const ROLES = { creator: "Creator", business: "Brand", admin: "Admin" };
export default function AdminUsers() {
  const me = useUser();
  const { data, error, reload } = useApi("/admin/users");
  const [q, setQ] = useState("");
  const [removing, setRemoving] = useState(null);
  const action = useAction();
  if (error && !data) return <Notice>{error}</Notice>;
  if (!data) return <Loading />;
  const rows = data.users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Accounts" description="Blocking an account takes effect immediately." />
      <div className="mb-4 max-w-sm"><Input type="search" aria-label="Search accounts" placeholder="Search name or email" value={q} onValue={setQ} /></div>
      {!removing && <div className="mb-4"><Notice>{action.error}</Notice></div>}
      <Table empty="No accounts found" rows={rows} columns={[
        ["Name", (u) => <><span className="font-medium">{u.name}</span><span className="block text-xs text-white/55">{u.email}</span></>], ["Role", (u) => ROLES[u.role]], ["Joined", (u) => day(u.created_at)],
        ["Access", (u) => <Badge tone={u.status === "active" ? "good" : "bad"}>{u.status === "active" ? "Active" : "Blocked"}</Badge>],
        ["Actions", (u) => u.id !== me?.id && <div className="flex gap-1"><Button small variant="secondary" disabled={action.busy} onClick={() => action.run(async () => { await api(`/admin/users/${u.id}`, { method: "PATCH", body: { status: u.status === "active" ? "blocked" : "active" } }); await reload(); })}>{u.status === "active" ? "Block" : "Unblock"}</Button><Button small variant="quiet" onClick={() => setRemoving(u)}>Delete</Button></div>],
      ]} />
      {removing && <Modal title={`Delete ${removing.name}?`} onClose={() => setRemoving(null)}><div className="space-y-4"><p className="text-sm leading-6 text-white/70">This permanently removes the account, its files, campaigns and collaboration history. It cannot be undone. Blocking keeps the records.</p><Notice>{action.error}</Notice><Button variant="danger" disabled={action.busy} onClick={() => action.run(async () => { await api(`/admin/users/${removing.id}`, { method: "DELETE" }); setRemoving(null); await reload(); })}>Delete permanently</Button></div></Modal>}
    </>
  );
}
