"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import LiveCreators from "../components/LiveCreators";
import { CATEGORIES_WITH_ALL, CREATORS, SHOW_CREATOR_INSTAGRAM, getAvatarUrl } from "../data/creators";

/* ─── Media helpers ─── */
const isImage = (url) => /\.(jpe?g|png|webp)$/i.test(url.split("?")[0]);

// Some URLs already carry a query string (?updatedAt=...)
const withTransform = (url, transform) =>
  `${url}${url.includes("?") ? "&" : "?"}tr=${transform}`;

// Still frame for a video, or a resized copy of an image.
// Stills are taken 2s in (so-2) because some videos open on a black frame.
const getThumbnail = (url, width) => {
  const [path, query] = url.split("?");
  const still = isImage(url) ? path : `${path}/ik-thumbnail.jpg`;
  return withTransform(
    query ? `${still}?${query}` : still,
    isImage(url) ? `w-${width}` : `w-${width},so-2`,
  );
};

/* ─── Display helpers ─── */
// "2700" → "2.7K", "30.8 K" → "30.8K", "124k" → "124K"
const formatFollowers = (value) => {
  const match = value.trim().match(/^([\d.]+)\s*([km])?$/i);
  if (!match) return value;
  const scale = { k: 1e3, m: 1e6 }[match[2]?.toLowerCase()] || 1;
  const count = parseFloat(match[1]) * scale;
  const short = (n) => String(Math.round(n * 10) / 10);
  if (count >= 1e6) return `${short(count / 1e6)}M`;
  if (count >= 1e3) return `${short(count / 1e3)}K`;
  return String(count);
};

// The source data separates niches with "|", "•", ",", "." or "- "
const formatNiche = (niche) => niche.replace(/\s*(?:[|•,.]|-\s)\s*/g, " · ");

const getInitials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

const getMediaLabel = (media) => {
  const images = media.filter(isImage).length;
  const videos = media.length - images;
  return [
    videos && `${videos} video${videos > 1 ? "s" : ""}`,
    images && `${images} photo${images > 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(" · ");
};

/* ─── Directory data ─── */
// Creators with a portfolio come first; order is otherwise unchanged
const DIRECTORY = [
  ...CREATORS.filter((creator) => creator.videos.length > 0),
  ...CREATORS.filter((creator) => creator.videos.length === 0),
];

// Only offer categories that have creators in them
const FILTERS = CATEGORIES_WITH_ALL.map((category) => ({
  ...category,
  count:
    category.id === "all"
      ? CREATORS.length
      : CREATORS.filter((creator) => creator.category === category.id).length,
})).filter((category) => category.count > 0);

function PlayIcon({ className }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 001.5.86l12-7.5a1 1 0 000-1.72l-12-7.5A1 1 0 007 4.5z" />
    </svg>
  );
}

function InstagramIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" />
    </svg>
  );
}

function ExternalIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  );
}

function Avatar({ creator, className }) {
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-blue/15 font-bold text-accent-blue ring-1 ring-white/15 ${className}`}
    >
      {creator.avatar ? (
        <img
          src={getAvatarUrl(creator.avatar)}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(creator.name)}</span>
      )}
    </div>
  );
}

function CreatorCard({ creator, onOpen }) {
  const [previewing, setPreviewing] = useState(false);
  const hasMedia = creator.videos.length > 0;
  // Lead with a video when there is one
  const coverIndex = Math.max(
    creator.videos.findIndex((url) => !isImage(url)),
    0,
  );
  const cover = creator.videos[coverIndex];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-colors duration-300 hover:border-accent-blue/50">
      {hasMedia ? (
        <button
          type="button"
          onClick={() => onOpen(creator, coverIndex)}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPreviewing(true)}
          onPointerLeave={() => setPreviewing(false)}
          aria-label={`View ${creator.name}'s portfolio`}
          className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-neutral-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-blue"
        >
          <img
            src={getThumbnail(cover, 480)}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {previewing && !isImage(cover) && (
            <video
              src={withTransform(cover, "orig-true")}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <span className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 to-transparent" />
          <span className="absolute inset-x-3 bottom-3 flex flex-col gap-2 text-xs font-semibold text-white">
            <span className="flex items-center gap-1.5">
              {!isImage(cover) && <PlayIcon className="h-3.5 w-3.5" />}
              {getMediaLabel(creator.videos)}
            </span>
            <span className="rounded-lg border border-white/25 bg-black/50 py-2 text-center backdrop-blur-sm transition-colors group-hover:border-white group-hover:bg-white group-hover:text-primary-black">
              View portfolio
            </span>
          </span>
        </button>
      ) : (
        <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-accent-blue/15 to-transparent">
          <Avatar creator={creator} className="h-20 w-20 text-2xl" />
          <p className="text-xs text-white/60">No portfolio yet</p>
        </div>
      )}

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <Avatar creator={creator} className="hidden h-10 w-10 text-sm sm:flex" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-bold text-white sm:text-base" title={creator.name}>
              {creator.name}
            </h2>
            {SHOW_CREATOR_INSTAGRAM && (
              <a
                href={creator.instagram}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${creator.handle} on Instagram`}
                className="flex items-center gap-1 text-xs text-white/60 transition-colors hover:text-accent-blue"
              >
                <InstagramIcon className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate">{creator.handle}</span>
              </a>
            )}
          </div>
        </div>

        <p className="mt-2.5 truncate text-xs text-white/70" title={formatNiche(creator.niche)}>
          {formatNiche(creator.niche)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <p className="text-sm font-bold text-white">
            {formatFollowers(creator.followers)}
            <span className="block text-[11px] font-normal text-white/60">followers</span>
          </p>
          <Link
            href="/onboarding/brand"
            aria-label={`Book ${creator.name}`}
            className="rounded-lg bg-accent-blue/15 px-4 py-2 text-xs font-semibold text-accent-blue transition-colors hover:bg-accent-blue hover:text-white group-hover:bg-accent-blue group-hover:text-white"
          >
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}

function PortfolioModal({ creator, initialIndex, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const dialogRef = useRef(null);
  const active = creator.videos[currentIndex];
  const ProfileHeader = SHOW_CREATOR_INSTAGRAM ? "a" : "div";

  // A native modal dialog sits above the navbar, traps focus and closes on Escape
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current.close()}
      aria-label={`${creator.name}'s portfolio`}
      className="fixed inset-0 m-auto h-[92dvh] max-h-[760px] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl border border-white/15 bg-zinc-950 text-white backdrop:bg-black/85 md:h-[85dvh] md:max-w-4xl"
    >
      <div className="flex h-full flex-col md:flex-row">
        <div className="min-h-0 flex-1 bg-black">
          {isImage(active) ? (
            <img
              src={getThumbnail(active, 1080)}
              alt={`${creator.name}, portfolio item ${currentIndex + 1}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <video
              key={active}
              src={withTransform(active, "orig-true")}
              poster={getThumbnail(active, 480)}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          )}
        </div>

        <div className="flex flex-shrink-0 flex-col gap-4 p-4 md:w-[360px] md:gap-6 md:overflow-y-auto md:p-6">
          <ProfileHeader
            {...(SHOW_CREATOR_INSTAGRAM && {
              href: creator.instagram,
              target: "_blank",
              rel: "noopener noreferrer",
              title: `Open ${creator.handle} on Instagram`,
            })}
            className="group/profile mr-12 flex items-center gap-3"
          >
            <Avatar creator={creator} className="h-12 w-12 text-base md:h-14 md:w-14" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">{creator.name}</h2>
              {SHOW_CREATOR_INSTAGRAM && (
                <span className="block truncate text-sm text-white/60 transition-colors group-hover/profile:text-accent-blue">
                  {creator.handle}
                </span>
              )}
            </div>
          </ProfileHeader>

          <dl className="hidden space-y-3 text-sm md:block">
            {[
              ["Followers", formatFollowers(creator.followers)],
              ["Category", creator.categoryName],
              ["Niche", formatNiche(creator.niche)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6">
                <dt className="text-white/60">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide md:grid md:grid-cols-3">
            {creator.videos.map((url, idx) => (
              <button
                key={url}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Show ${isImage(url) ? "photo" : "video"} ${idx + 1}`}
                aria-current={idx === currentIndex}
                className={`relative aspect-[3/4] w-14 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-neutral-900 transition md:w-full ${
                  idx === currentIndex
                    ? "border-accent-blue"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={getThumbnail(url, 480)}
                  alt=""
                  className="h-full w-full object-cover"
                />
                {!isImage(url) && (
                  <PlayIcon className="absolute bottom-1.5 left-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-auto flex flex-shrink-0 flex-col gap-2.5">
            {SHOW_CREATOR_INSTAGRAM && (
              <a
                href={creator.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10"
              >
                <InstagramIcon className="h-4 w-4" />
                View Instagram profile
                <ExternalIcon className="h-3.5 w-3.5 text-white/60" />
              </a>
            )}
            <Link
              href="/onboarding/brand"
              className="flex h-12 items-center justify-center rounded-xl bg-accent-blue text-sm font-semibold text-white transition-colors hover:bg-accent-blue-hover"
            >
              Book this creator
            </Link>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => dialogRef.current.close()}
        aria-label="Close portfolio"
        className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-zinc-900/80 text-white transition-colors hover:bg-zinc-700"
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </dialog>
  );
}

export default function CreatorsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [filtersStuck, setFiltersStuck] = useState(false);
  const filtersSentinelRef = useRef(null);

  // The filter bar only needs a background once cards scroll beneath it
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setFiltersStuck(!entry.isIntersecting),
      { rootMargin: "-80px 0px 0px 0px" },
    );
    observer.observe(filtersSentinelRef.current);
    return () => observer.disconnect();
  }, []);

  const filteredCreators = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DIRECTORY.filter(
      (creator) =>
        (selectedCategory === "all" || creator.category === selectedCategory) &&
        [creator.name, creator.niche, creator.handle, creator.categoryName].some(
          (text) => text.toLowerCase().includes(query),
        ),
    );
  }, [selectedCategory, searchQuery]);

  return (
    <div className="relative min-h-screen bg-primary-black text-white">
      {/* Background glow, clipped here so the filter bar can stay sticky */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[1100px] -translate-x-1/2 bg-accent-blue/15 blur-[150px]" />
      </div>

      <Navbar />

      <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
        <LiveCreators />

        {/* Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore <span className="gradient-text">Video Creators</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Browse portfolios from India’s top UGC creators and book the right
              fit.
            </p>
          </div>

          <div className="relative w-full flex-shrink-0 md:w-80">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search creators"
              placeholder="Search name, niche or handle"
              className="h-12 w-full rounded-xl border border-white/15 bg-white/5 pl-11 pr-16 text-base text-white transition-all placeholder:text-white/50 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/30 sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-2 text-xs font-semibold text-white/60 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category filters */}
        <div ref={filtersSentinelRef} className="mt-4 h-px" />
        <div
          className={`sticky top-[68px] z-20 -mx-4 px-4 py-3 transition-colors sm:-mx-6 sm:px-6 md:top-[80px] ${
            filtersStuck ? "bg-primary-black" : ""
          }`}
        >
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide lg:flex-wrap">
            {FILTERS.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={isActive}
                  className={`flex-shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-white bg-white text-primary-black"
                      : "border-white/15 bg-zinc-900 text-white/75 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {category.label}
                  <span className={`ml-1.5 font-normal ${isActive ? "text-black/60" : "text-white/55"}`}>
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Creator grid */}
        {filteredCreators.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-16 text-center">
            <p className="font-medium text-white/80">No creators match your search.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="mt-4 cursor-pointer rounded-xl bg-accent-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-blue-hover"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredCreators.map((creator) => (
              <CreatorCard
                key={creator.handle || creator.name}
                creator={creator}
                onOpen={(selected, index) => setActiveModal({ creator: selected, index })}
              />
            ))}
          </div>
        )}
      </main>

      {activeModal && (
        <PortfolioModal
          creator={activeModal.creator}
          initialIndex={activeModal.index}
          onClose={() => setActiveModal(null)}
        />
      )}

      <footer className="relative border-t border-white/10 py-8 text-sm text-white/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <p>
            <span className="text-base font-bold text-white">
              Space<span className="text-accent-blue">bar</span>
            </span>{" "}
            — The Video Creator Marketplace
          </p>
          <p>© 2026 Spacebar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
