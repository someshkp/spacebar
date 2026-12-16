"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, clearSession, dashboardPath } from "../../lib/api";
import { useApi, useLive, useLiveConnection, useUser } from "../../lib/hooks";
import { LogoMark } from "./Hero";
import Icon from "./Icon";
import { Avatar, Loading, time } from "./ui";

const NAV = {
  creator: { title: "Creator Studio", links: [["Overview", "/dashboard/creator", "home"], ["Invitations", "/dashboard/creator/invitations", "mail"], ["Collaborations", "/collaborations", "chat"], ["Profile & portfolio", "/onboarding/creator", "user"]] },
  business: { title: "Brand Studio", links: [["Overview", "/dashboard/brand", "home"], ["Campaigns", "/dashboard/brand/campaigns", "megaphone"], ["Find creators", "/dashboard/brand/discover", "search"], ["Collaborations", "/collaborations", "chat"], ["Brand profile", "/onboarding/brand", "store"]] },
  admin: { title: "Spacebar Admin", links: [["Overview", "/admin", "home"], ["Creators", "/admin/creators", "users"], ["Brands", "/admin/brands", "store"], ["Campaigns", "/admin/campaigns", "megaphone"], ["Collaborations", "/admin/collaborations", "chat"], ["Accounts", "/admin/users", "shield"], ["Audit log", "/admin/audit", "list"], ["System logs", "/admin/logs", "pulse"], ["Settings", "/admin/settings", "settings"]] },
};
const requiredRole = (path) => (path.startsWith("/admin") ? "admin" : /^\/(dashboard|onboarding)\/creator/.test(path) ? "creator" : /^\/(dashboard|onboarding)\/brand/.test(path) ? "business" : null);

function Notifications({ onNavigate }) {
  const { data, reload } = useApi("/notifications");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useLive((event) => event.type === "notification" && reload());
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape" || (event.type === "mousedown" && !box.current?.contains(event.target))) setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, []);
  const read = async (link) => { await api("/notifications/read", { method: "POST", body: link ? { link } : {} }).catch(() => {}); reload(); };
  const unread = data?.unread || 0;
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen(!open)} className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white">
        <Icon name="bell" />
        {unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-blue px-1 text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-[70dvh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-[#1a1d23] shadow-2xl shadow-black/60">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><p className="text-sm font-semibold">Notifications</p>{unread > 0 && <button type="button" onClick={() => read()} className="cursor-pointer text-xs font-medium text-blue-300 hover:text-blue-200">Mark all read</button>}</div>
          {!data?.notifications.length ? <p className="px-4 py-8 text-center text-sm text-white/60">Nothing yet.</p> : data.notifications.map((item) => (
            <Link key={item.id} href={item.link || "#"} onClick={() => { setOpen(false); read(item.link); onNavigate(); }} className={`block border-b border-white/5 px-4 py-3 last:border-0 hover:bg-white/5 ${item.read_at ? "" : "bg-accent-blue/10"}`}>
              <span className="block text-sm font-medium [overflow-wrap:anywhere]">{item.title}</span>
              {item.body && <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-white/60 [overflow-wrap:anywhere]">{item.body}</span>}
              <span className="mt-1 block text-[11px] text-white/45">{time(item.created_at)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Shell({ children }) {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const role = requiredRole(pathname);
  const allowed = user && (!role || user.role === role);
  useLiveConnection(user?.id);
  useEffect(() => {
    if (user === undefined || allowed) return;
    if (user) router.replace(dashboardPath(user.role));
    else router.replace(`/account?${new URLSearchParams({ ...(pathname.startsWith("/onboarding") ? { mode: "signup" } : {}), ...(role && role !== "admin" ? { type: role } : {}), next: pathname })}`);
  }, [user, allowed, pathname, role, router]);
  // Picks up role or name changes made since sign-in.
  useEffect(() => { if (user?.id) api("/me").catch(() => {}); }, [user?.id]);
  if (!allowed) return <main className="min-h-screen bg-primary-black text-white"><Loading /></main>;

  const nav = NAV[user.role];
  const active = nav.links.map(([, href]) => href).filter((href) => pathname === href || pathname.startsWith(`${href}/`)).sort((a, b) => b.length - a.length)[0];
  async function signOut() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    clearSession();
    window.location.assign("/account");
  }
  const links = (
    <nav aria-label={nav.title} className="space-y-1">
      {nav.links.map(([label, href, icon]) => (
        <Link key={href} href={href} onClick={() => setMenu(false)} aria-current={active === href ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-studio-blue aria-[current=page]:text-white"><Icon name={icon} />{label}</Link>
      ))}
    </nav>
  );
  const account = (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
      <Avatar name={user.name} size="h-10 w-10" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-white/60" title={user.email}>{user.email}</p></div>
      <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/65 hover:bg-white/10 hover:text-white"><Icon name="exit" /></button>
    </div>
  );
  return (
    <div className="studio min-h-screen bg-primary-black text-white lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col justify-between gap-6 overflow-y-auto bg-[#101216] p-4 lg:flex">
        <div>
          <Link href="/" className="mb-8 flex items-center gap-3 px-2 pt-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-studio-blue"><LogoMark className="h-5 w-5 text-white" /></span><span><span className="block text-lg font-bold leading-tight tracking-tight">Spacebar</span><span className="block text-xs text-white/60">{nav.title}</span></span></Link>
          {links}
        </div>
        {account}
      </aside>
      <div className="min-w-0">
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between bg-primary-black/90 px-4 backdrop-blur sm:px-8">
          <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)} className="-ml-2 flex h-10 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold hover:bg-white/10 lg:hidden"><Icon name={menu ? "close" : "menu"} />{nav.title}</button>
          <p className="hidden text-sm font-medium text-white/60 lg:block">{nav.links.find(([, href]) => href === active)?.[0]}</p>
          <Notifications onNavigate={() => setMenu(false)} />
        </div>
        {menu && <div className="space-y-4 border-b border-white/10 bg-[#101216] p-4 lg:hidden">{links}{account}</div>}
        <main className="mx-auto max-w-[80rem] px-4 pb-16 pt-3 sm:px-8 sm:pt-4">{children}</main>
      </div>
    </div>
  );
}
