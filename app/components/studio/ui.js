"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "../../lib/toast";
import { uploadFile } from "../../lib/api";

export const money = (value) => (value == null ? "—" : `₹${Number(value).toLocaleString("en-IN")}`);
export const day = (value) => (value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", ...(String(value).length === 10 ? { timeZone: "UTC" } : {}) }) : "—");
export const time = (value) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const compact = (value) => Number(value || 0).toLocaleString("en-IN", { notation: "compact", maximumFractionDigits: 1 });

const LABELS = {
  registered: "Registered", incomplete: "Profile incomplete", under_review: "Under review", matching: "Matching creators", creators_invited: "Creators invited",
  creator_accepted: "Creator accepted", in_progress: "In progress", negotiating: "Agreeing terms", active: "Content in progress", revision_requested: "Changes requested", submitted: "Submitted",
};
export const statusLabel = (status) => LABELS[status] || (status ? status[0].toUpperCase() + status.slice(1).replaceAll("_", " ") : "");
const TONES = {
  good: ["approved", "completed", "accepted", "published", "resolved"],
  info: ["submitted", "under_review", "active", "in_progress", "creator_accepted", "matching", "creators_invited"],
  warn: ["pending", "incomplete", "negotiating", "revision_requested", "proposed", "registered"],
  bad: ["cancelled", "disputed", "declined", "blocked", "rejected", "open"],
};
const DOT = { good: "bg-emerald-400", info: "bg-accent-blue", warn: "bg-amber-300", bad: "bg-rose-400" };
const TONE_CLASS = { good: "bg-emerald-400/10 text-emerald-300", info: "bg-accent-blue/15 text-blue-300", warn: "bg-amber-400/10 text-amber-200", bad: "bg-rose-400/10 text-rose-300", plain: "bg-white/10 text-white/70" };
export function Badge({ status, tone, children }) {
  const picked = tone || Object.keys(TONES).find((key) => TONES[key].includes(status)) || "plain";
  return <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASS[picked]}`}>{DOT[picked] && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOT[picked]}`} />}{children || statusLabel(status)}</span>;
}

const BUTTON = {
  primary: "bg-studio-blue text-white hover:bg-accent-blue-hover",
  light: "bg-white text-[#173f9f] hover:bg-blue-50",
  onBlue: "bg-white/15 text-white hover:bg-white/25",
  secondary: "bg-white/10 text-white hover:bg-white/15",
  danger: "border border-rose-400/30 bg-rose-400/10 text-rose-200 hover:bg-rose-400/20",
  quiet: "text-white/70 hover:bg-white/10 hover:text-white",
};
const buttonClass = (variant, small, className) =>
  `inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-50 ${small ? "min-h-9 px-3 py-1.5 text-xs" : "min-h-11 px-5 py-2 text-sm"} ${BUTTON[variant]} ${className}`;
export function Button({ variant = "primary", small, className = "", type = "button", ...props }) {
  return <button type={type} className={buttonClass(variant, small, className)} {...props} />;
}
export function ButtonLink({ variant = "primary", small, className = "", ...props }) {
  return <Link className={buttonClass(variant, small, className)} {...props} />;
}

export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl bg-studio-card p-5 sm:p-6 ${className}`}>
      {(title || action) && <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}
export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
export function Stats({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 lg:grid-cols-4">
      {items.map(([label, value, note]) => (
        <div key={label} className="bg-studio-card p-5">
          <dt className="text-sm text-white/65">{label}</dt>
          <dd className="mt-2 text-[1.75rem] font-bold leading-none tracking-tight">{value}</dd>
          {note && <dd className="mt-2.5 text-xs leading-5 text-white/55">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
export const Loading = ({ label = "Loading…" }) => (
  <div role="status" className="space-y-4 py-2">
    <span className="sr-only">{label}</span>
    {["h-28", "h-20", "h-20"].map((height, i) => <div key={i} className={`${height} rounded-2xl bg-white/[0.06] motion-safe:animate-pulse`} />)}
  </div>
);
// Errors (the default tone) show as a toast; other tones stay inline.
function ErrorToast({ children }) {
  useEffect(() => { if (children) toast.error(children); }, [children]);
  return null;
}
export function Notice({ tone = "bad", children }) {
  if (tone === "bad") return <ErrorToast>{children}</ErrorToast>;
  if (!children) return null;
  const style = { bad: "border-rose-400/30 bg-rose-400/10 text-rose-100", info: "border-blue-400/30 bg-blue-400/10 text-blue-100", warn: "border-amber-300/30 bg-amber-300/10 text-amber-100", good: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" }[tone];
  return <div role={tone === "bad" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm leading-6 [overflow-wrap:anywhere] ${style}`}>{children}</div>;
}
export function Empty({ title, children, action }) {
  return (
    <div className="rounded-2xl bg-studio-card px-6 py-14 text-center">
      <svg viewBox="0 0 120 64" aria-hidden="true" className="mx-auto mb-5 h-16 w-30 text-accent-blue"><g fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.5"><ellipse cx="60" cy="32" rx="54" ry="17" transform="rotate(-12 60 32)" /></g><circle cx="60" cy="32" r="13" fill="currentColor" /><circle cx="110" cy="17" r="4.5" fill="#fff" /><circle cx="17" cy="47" r="3" fill="currentColor" /></svg>
      <p className="text-lg font-semibold">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/60">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export function Avatar({ src, name = "", size = "h-11 w-11", solid }) {
  return src
    // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs cannot be optimized
    ? <img src={src} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
    : <span aria-hidden="true" className={`${size} flex shrink-0 items-center justify-center rounded-full text-sm font-semibold ${solid ? "bg-[#0f1a38] text-white" : "bg-accent-blue/20 text-blue-200"}`}>{name.trim()[0]?.toUpperCase() || "?"}</span>;
}

/* ── Form controls ── */
export const inputClass = "block w-full rounded-xl border border-white/15 bg-[#0c0e12] px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/25 disabled:opacity-50";
export function Field({ label, hint, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-white/90">{label}{required && <span className="text-blue-300"> *</span>}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-5 text-white/55">{hint}</span>}
    </label>
  );
}
export const Input = ({ onValue, value, ...props }) => <input className={inputClass} value={value ?? ""} onChange={(e) => onValue(e.target.value)} {...props} />;
export const Textarea = ({ onValue, value, rows = 4, ...props }) => <textarea className={inputClass} rows={rows} value={value ?? ""} onChange={(e) => onValue(e.target.value)} {...props} />;
export function Select({ onValue, value, options, placeholder = "Select…", ...props }) {
  const entries = Array.isArray(options) ? options.map((o) => [o, o]) : Object.entries(options);
  return (
    <select className={`${inputClass} [&>option]:bg-zinc-900`} value={value ?? ""} onChange={(e) => onValue(e.target.value)} {...props}>
      {placeholder !== null && <option value="">{placeholder}</option>}
      {entries.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  );
}
export function Chips({ label, hint, options, value = [], onValue, required }) {
  const toggle = (option) => onValue(value.includes(option) ? value.filter((x) => x !== option) : [...value, option]);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-white/90">{label}{required && <span className="text-blue-300"> *</span>}</legend>
      {hint && <p className="mb-2 text-xs leading-5 text-white/55">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={value.includes(option)} onClick={() => toggle(option)} className="min-h-9 cursor-pointer rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/75 transition-colors hover:border-white/40 aria-pressed:border-accent-blue aria-pressed:bg-accent-blue/20 aria-pressed:text-white">{option}</button>
        ))}
      </div>
    </fieldset>
  );
}
export function Check({ label, hint, value, onValue }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <input type="checkbox" checked={Boolean(value)} onChange={(e) => onValue(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-accent-blue" />
      <span className="text-sm leading-6"><span className="font-medium text-white/90">{label}</span>{hint && <span className="block text-xs leading-5 text-white/55">{hint}</span>}</span>
    </label>
  );
}
// Comma-separated text edited freely, reported as a list.
export function ListInput({ value = [], onValue, ...props }) {
  const [text, setText] = useState(value.join(", "));
  return <input className={inputClass} value={text} onChange={(e) => { setText(e.target.value); onValue([...new Set(e.target.value.split(",").map((x) => x.trim()).filter(Boolean))]); }} {...props} />;
}
export function UploadButton({ purpose, collaborationId, accept, onFile, children = "Upload", variant = "secondary", small, prepare }) {
  const input = useRef(null);
  const [state, setState] = useState({});
  async function pick(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setState({ busy: true });
    try {
      const uploaded = await uploadFile(file, { purpose, collaborationId });
      await onFile(uploaded, prepare ? await prepare(file) : undefined);
      setState({});
    } catch (error) {
      setState({ error: error.message });
    }
  }
  return (
    <div>
      <input ref={input} type="file" accept={accept} className="hidden" onChange={pick} />
      <Button variant={variant} small={small} disabled={state.busy} onClick={() => input.current.click()}>{state.busy ? "Uploading…" : children}</Button>
      {state.error && <p role="alert" className="mt-2 text-xs text-rose-300">{state.error}</p>}
    </div>
  );
}
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={heading} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()} className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-[#1a1d23] p-0 text-white shadow-2xl shadow-black backdrop:bg-black/70 backdrop:backdrop-blur-sm ${wide ? "max-w-4xl" : "max-w-lg"}`}>
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={heading} className="text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xl text-white/60 hover:bg-white/10 hover:text-white">×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Tabs({ tabs, value, onValue, label }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-studio-card p-1 scrollbar-hide">
      {tabs.map(([key, text, count]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onValue(key)} className="min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 text-sm font-medium text-white/65 transition-colors hover:text-white aria-pressed:bg-white/10 aria-pressed:text-white">
          {text}{count != null && <span className="ml-2 text-xs tabular-nums text-white/50">{count}</span>}
        </button>
      ))}
    </div>
  );
}
