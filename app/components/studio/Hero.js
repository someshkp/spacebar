import { Avatar } from "./ui";

// People sit on two orbits; empty places become small moons.
const SPOTS = [[1, 20], [0, 150], [1, 245], [0, 320], [1, 115]];
const RINGS = [{ radius: 88, spin: "orbit-slow", back: "orbit-slow-back" }, { radius: 146, spin: "orbit-slower", back: "orbit-slower-back" }];
function Orbit({ center, people }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -right-28 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 sm:-right-16 lg:right-2">
      <span className="absolute inset-0 m-auto h-[26rem] w-[26rem] rounded-full border border-white/10" />
      {RINGS.map((ring, index) => (
        <div key={ring.radius} className={`absolute inset-0 ${ring.spin}`}>
          <span className="absolute inset-0 m-auto rounded-full border border-white/25" style={{ width: ring.radius * 2, height: ring.radius * 2 }} />
          {SPOTS.map(([level, angle], i) => {
            if (level !== index) return null;
            const x = Math.round(Math.cos((angle * Math.PI) / 180) * ring.radius);
            const y = Math.round(Math.sin((angle * Math.PI) / 180) * ring.radius);
            return (
              <span key={angle} className="absolute left-1/2 top-1/2 max-sm:hidden" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
                <span className={`block ${ring.back}`}>{people[i] ? <span className="block rounded-full ring-4 ring-[#2a62e0]"><Avatar src={people[i].src} name={people[i].name} size="h-12 w-12" solid /></span> : <span className="block h-3 w-3 rounded-full bg-white/60" />}</span>
              </span>
            );
          })}
        </div>
      ))}
      <span className="absolute inset-0 m-auto flex h-20 w-20 max-sm:hidden items-center justify-center rounded-full bg-white shadow-[0_0_0_10px_rgba(255,255,255,0.14)]">{center}</span>
    </div>
  );
}
export default function Hero({ title, message, actions, badge, center, people = [] }) {
  return (
    <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#1d4fc4] to-[#2f6bf0] px-6 py-9 sm:px-10 sm:py-12">
      <Orbit center={center} people={people} />
      <div className="relative max-w-xl sm:max-w-[58%] lg:max-w-[56%]">
        {badge && <div className="mb-4">{badge}</div>}
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-balance [overflow-wrap:anywhere] sm:text-[2.5rem]">{title}</h1>
        {message && <p className="mt-3 max-w-md text-base leading-7 text-white/90 [overflow-wrap:anywhere]">{message}</p>}
        {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}
export const LogoMark = ({ className = "h-9 w-9 text-[#2f6bf0]" }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
