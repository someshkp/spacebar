"use client";
import { useOptions } from "../../lib/hooks";
import { compact, day } from "./ui";

const Row = ({ label, children }) => (children ? <div><dt className="text-xs text-white/55">{label}</dt><dd className="mt-1 whitespace-pre-line text-sm leading-6 [overflow-wrap:anywhere]">{children}</dd></div> : null);
const range = (min, max, format = String) => (min == null && max == null ? "" : min != null && max != null ? `${format(min)} to ${format(max)}` : min != null ? `${format(min)} and above` : `Up to ${format(max)}`);
export const deliverableText = (list) => list.map((d) => `${d.quantity} × ${d.format}`).join(", ");

// The same campaign brief, shown identically to brands, creators and admins.
export default function Brief({ campaign: c }) {
  const options = useOptions();
  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      <Row label="Product">{c.productName}</Row>
      <Row label="Objective">{c.objective}</Row>
      <div className="sm:col-span-2"><Row label="Product details">{c.productDetails}</Row></div>
      <Row label="Deliverables">{deliverableText(c.deliverables)}</Row>
      <Row label="Timeline">{(c.startDate || c.deadline) && `${day(c.startDate)} to ${day(c.deadline)}`}</Row>
      <div className="sm:col-span-2"><Row label="Creative instructions">{c.instructions}</Row></div>
      <Row label="Creators needed">{`${c.creatorCount} · ${[c.platform, c.niche, ...c.subcategories].filter(Boolean).join(", ")}`}</Row>
      <Row label="Preferred location">{[c.city, c.state].filter(Boolean).join(", ") && `${[c.city, c.state].filter(Boolean).join(", ")}${c.locationRequired ? " (required)" : ""}`}</Row>
      <Row label="Languages">{c.languages.join(", ")}</Row>
      <Row label="Follower range">{range(c.followersMin, c.followersMax, compact)}</Row>
      <Row label="Target audience">{[range(c.audienceAgeMin, c.audienceAgeMax), c.audienceGender !== "any" && c.audienceGender, c.audienceInterests.join(", ")].filter(Boolean).join(" · ")}</Row>
      <Row label="Content usage">{options?.usageRights[c.usageRights]}</Row>
      <Row label="Revisions included">{String(c.revisions)}</Row>
      <Row label="Product shipping">{c.shippingRequired ? "The brand ships the product" : "Not required"}</Row>
      <Row label="Exclusivity">{c.exclusivity}</Row>
      <Row label="Expected outcome">{c.expectedOutcome}</Row>
      {c.referenceLinks.length > 0 && <div className="sm:col-span-2"><dt className="text-xs text-white/55">References</dt><dd className="mt-1 space-y-1 text-sm">{c.referenceLinks.map((link) => <a key={link} href={link} target="_blank" rel="noreferrer noopener" className="block truncate text-blue-300 hover:underline">{link}</a>)}</dd></div>}
    </dl>
  );
}
