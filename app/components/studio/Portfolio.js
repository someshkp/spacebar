"use client";
import { useState } from "react";
import { api, uploadFile } from "../../lib/api";
import { useAction } from "../../lib/hooks";
import { Thumb } from "./Creator";
import { Button, Field, Input, Notice, Select, inputClass } from "./ui";

// A still from the video, made in the browser, so portfolios load fast without server transcoding.
function videoThumbnail(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const finish = (blob) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(blob || null); };
    const timer = setTimeout(finish, 8000);
    video.muted = true;
    video.playsInline = true;
    video.onerror = () => finish();
    video.onloadeddata = () => { video.currentTime = Math.min(1, video.duration / 2 || 0); };
    video.onseeked = () => {
      const scale = Math.min(1, 720 / video.videoWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(finish, "image/jpeg", 0.8);
    };
    video.src = url;
  });
}

export default function Portfolio({ items, options, onProfile }) {
  const blank = { title: "", contentType: "", brandName: "", externalUrl: "" };
  const [draft, setDraft] = useState(blank);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const add = useAction();
  const remove = useAction();
  const set = (key) => (value) => setDraft({ ...draft, [key]: value });
  const save = () => add.run(async () => {
    if (!file && !draft.externalUrl) throw new Error("Choose a file, or paste a link to your work.");
    let fileId, thumbnailFileId;
    if (file) {
      const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : "document";
      if (file.size > options.limits[kind] * 1024 * 1024) throw new Error(`This ${kind} is larger than the ${options.limits[kind]} MB limit.`);
      const still = kind === "video" ? await videoThumbnail(file) : null;
      fileId = (await uploadFile(file, { purpose: "portfolio" })).id;
      if (still) thumbnailFileId = (await uploadFile(still, { purpose: "portfolio", name: "thumbnail.jpg" })).id;
    }
    onProfile((await api("/creator/portfolio", { method: "POST", body: { ...draft, fileId, thumbnailFileId } })).profile);
    setDraft(blank);
    setFile(null);
    setFileKey((key) => key + 1);
  });
  return (
    <div className="space-y-5">
      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-xl border border-white/10">
              <Thumb item={item} className="aspect-square" />
              <div className="p-3"><p className="truncate text-sm font-medium">{item.title}</p><p className="truncate text-xs text-white/60">{item.contentType}</p>
                <Button small variant="quiet" className="-ml-3 mt-1" disabled={remove.busy} aria-label={`Remove ${item.title}`} onClick={() => remove.run(async () => onProfile((await api(`/creator/portfolio/${item.id}`, { method: "DELETE" })).profile))}>Remove</Button></div>
            </li>
          ))}
        </ul>
      )}
      <Notice>{remove.error}</Notice>
      <div className="space-y-4 rounded-xl border border-dashed border-white/20 p-4 sm:p-5">
        <p className="text-sm font-semibold">Add your work</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" required><Input maxLength={160} value={draft.title} onValue={set("title")} /></Field>
          <Field label="Content type" required><Select options={options.contentFormats} value={draft.contentType} onValue={set("contentType")} /></Field>
          <Field label="Brand (optional)"><Input maxLength={120} value={draft.brandName} onValue={set("brandName")} /></Field>
          <Field label="Link (optional)" hint="For work that is already published online."><Input type="url" placeholder="https://" value={draft.externalUrl} onValue={set("externalUrl")} /></Field>
        </div>
        <Field label="File" hint={`MP4 or MOV up to ${options.limits.video} MB, JPEG, PNG or WebP up to ${options.limits.image} MB, PDF up to ${options.limits.document} MB.`}>
          <input key={fileKey} type="file" accept="video/mp4,video/quicktime,image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setFile(event.target.files[0] || null)} className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-white`} />
        </Field>
        <Notice>{add.error}</Notice>
        <Button variant="secondary" disabled={add.busy || !draft.title || !draft.contentType} onClick={save}>{add.busy ? "Uploading…" : "Add to portfolio"}</Button>
      </div>
    </div>
  );
}
