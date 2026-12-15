import { resolveActiveSeason } from "@shared/siteTime";
import { useEffect, useState, type CSSProperties } from "react";
import { resolveSeason, type StoreSettings } from "@shared/store";
import { safeSrc } from "@/lib/format";
import { AmbientSound } from "./AmbientSound";
import { SeasonCanvas } from "./SeasonCanvas";

const FALLBACK_LOGO = "/assets/noizy-logo.jpg";
function motionDuration(speed: number, base: number) {
  return `${Math.max(4, base / Math.max(0.35, speed))}s`;
}

/** Detailed shaded Santa (inline SVG: gradients, fur trim, beard, belt, boots, gift sack) with a run cycle. */
function SantaFigure() {
  return (
    <svg viewBox="0 0 80 100" className="santa-fig h-16 w-14 sm:h-24 sm:w-20" role="img" aria-label="Santa running across the page">
      <defs>
        <linearGradient id="sc-suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff3b30" /><stop offset=".55" stopColor="#c4161c" /><stop offset="1" stopColor="#7d0b12" /></linearGradient>
        <linearGradient id="sc-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9dee6" /></linearGradient>
        <radialGradient id="sc-skin" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#ffd9bd" /><stop offset="1" stopColor="#e29f78" /></radialGradient>
        <linearGradient id="sc-boot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2417" /><stop offset="1" stopColor="#120a06" /></linearGradient>
        <linearGradient id="sc-sack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b8895a" /><stop offset="1" stopColor="#6d4a2a" /></linearGradient>
      </defs>
      <ellipse cx="40" cy="97" rx="22" ry="2.6" fill="#000" opacity=".35" />
      <g className="santa-sack"><path d="M52 46c10-4 22 2 21 15-1 12-12 17-22 11z" fill="url(#sc-sack)" /><path d="M54 48c3-2 7-3 10-2" stroke="#4a3018" strokeWidth="1.2" fill="none" /><rect x="56" y="40" width="8" height="8" rx="1.5" fill="#2fbf71" /><rect x="59.2" y="40" width="1.6" height="8" fill="#ffd166" /></g>
      <g className="santa-leg santa-leg-a"><path d="M30 62h10l-1 24H29z" fill="url(#sc-suit)" /><path d="M27 84h15c1 0 2 1 2 3v5H27c-2 0-3-1-3-3 0-3 1-5 3-5z" fill="url(#sc-boot)" /><rect x="28" y="82" width="13" height="4" rx="2" fill="url(#sc-fur)" /></g>
      <g className="santa-leg santa-leg-b"><path d="M40 62h10l1 24H41z" fill="url(#sc-suit)" /><path d="M39 84h15c2 0 3 2 3 5 0 2-1 3-3 3H39z" fill="url(#sc-boot)" /><rect x="39" y="82" width="13" height="4" rx="2" fill="url(#sc-fur)" /></g>
      <g className="santa-torso">
        <path d="M24 40c0-9 7-14 16-14s16 5 16 14l2 26c-5 5-12 6-18 6s-13-1-18-6z" fill="url(#sc-suit)" />
        <path d="M30 28c2 9 6 12 10 12s8-3 10-12" fill="none" stroke="#7d0b12" strokeWidth="1" opacity=".5" />
        <rect x="23" y="52" width="34" height="6" fill="#16110f" /><rect x="35" y="51" width="10" height="8" rx="1.5" fill="#f5c542" /><rect x="37.4" y="53.4" width="5.2" height="3.2" rx=".8" fill="#16110f" />
        <path d="M22 66c6 6 14 7 18 7s12-1 18-7l1 5c-6 6-14 8-19 8s-13-2-19-8z" fill="url(#sc-fur)" />
        <path d="M40 30v36" stroke="url(#sc-fur)" strokeWidth="4" strokeLinecap="round" opacity=".95" />
        <g className="santa-arm"><path d="M22 34c-5 3-7 10-6 20l7 1c0-8 1-13 3-17z" fill="url(#sc-suit)" /><circle cx="19.5" cy="57" r="4.6" fill="url(#sc-fur)" /><circle cx="19.5" cy="57" r="2.6" fill="#241a16" /></g>
        <g className="santa-head">
          <circle cx="40" cy="20" r="11" fill="url(#sc-skin)" />
          <ellipse cx="34.5" cy="23.5" rx="2.6" ry="1.8" fill="#ff8f86" opacity=".55" /><ellipse cx="45.5" cy="23.5" rx="2.6" ry="1.8" fill="#ff8f86" opacity=".55" />
          <circle cx="35.5" cy="19" r="1.5" fill="#1b1b1b" /><circle cx="44.5" cy="19" r="1.5" fill="#1b1b1b" /><circle cx="36" cy="18.5" r=".5" fill="#fff" /><circle cx="45" cy="18.5" r=".5" fill="#fff" />
          <path d="M32.5 16.5c1.8-1.5 3.8-1.6 5.2-.4M42.3 16.1c1.4-1.2 3.4-1.1 5.2.4" stroke="#e8e8ee" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="23" r="2.2" fill="#f0a085" />
          <path d="M27.5 22c-2 11 5 20 12.5 20s14.5-9 12.5-20c-2 3-5 5-8 4.6-1.6-1.4-3.4-1.4-5 0-3 .4-6-1.6-8-4.6z" fill="url(#sc-fur)" />
          <path d="M34 28c2 2 4 2 6 .6 2 1.400 4 1.400 6-.6" stroke="#cfd5de" strokeWidth="1" fill="none" />
          <path d="M37 27.600c1.800 1.200 4.200 1.200 6 0" stroke="#b9c0cb" strokeWidth=".9" fill="none" />
          <path d="M28.500 16c0-8 5-13 11.500-13 5 0 9 3 11 8 1 2.500 1.500 4.500 1.500 6z" fill="url(#sc-suit)" />
          <path d="M28 16c4-1.500 8-2 12-2s9 .8 12.500 2l.5 4c-4-1.600-8.500-2.400-13-2.400S32 18.400 28 20z" fill="url(#sc-fur)" />
          <circle className="santa-pom" cx="55" cy="14" r="4.200" fill="url(#sc-fur)" />
        </g>
      </g>
    </svg>
  );
}

function Snowman() {
  return (
    <svg viewBox="0 0 50 70" className="santa-friend santa-friend-snowman h-11 w-8 sm:h-16 sm:w-12" role="img" aria-label="Snowman running">
      <defs>
        <radialGradient id="sn-ball" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c7d3e3" /></radialGradient>
      </defs>
      <ellipse cx="25" cy="68" rx="14" ry="2" fill="#000" opacity=".3" />
      <circle cx="25" cy="52" r="15" fill="url(#sn-ball)" /><circle cx="25" cy="33" r="11.500" fill="url(#sn-ball)" /><circle cx="25" cy="16" r="9" fill="url(#sn-ball)" />
      <g className="santa-arm"><path d="M15 31L3 22M8 25.500L5 19" stroke="#5b3a1e" strokeWidth="1.800" strokeLinecap="round" fill="none" /></g>
      <path d="M35 31l12-9M42 26l3-6" stroke="#5b3a1e" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <rect x="17" y="4" width="16" height="3" rx="1.500" fill="#1a1a1a" /><rect x="19.500" y="-4" width="11" height="9" rx="1.500" fill="#1a1a1a" /><rect x="19.500" y="0" width="11" height="2" fill="#d4181f" />
      <circle cx="21.500" cy="14.500" r="1.200" fill="#111" /><circle cx="28.500" cy="14.500" r="1.200" fill="#111" />
      <path d="M25 17.500l9 2-9 2z" fill="#ff8a1f" />
      <path d="M20 21c3 2 7 2 10 0" stroke="#111" strokeWidth=".9" fill="none" strokeLinecap="round" />
      <path d="M16 26c6 4 12 4 18 0l1 4c-7 4-13 4-20 0z" fill="#d4181f" /><path d="M32 29l4 9-4 1z" fill="#a50f16" />
      <circle cx="25" cy="42" r="1.300" fill="#111" /><circle cx="25" cy="50" r="1.300" fill="#111" /><circle cx="25" cy="58" r="1.300" fill="#111" />
    </svg>
  );
}

function Penguin() {
  return (
    <svg viewBox="0 0 44 60" className="santa-friend santa-friend-penguin h-9 w-7 sm:h-14 sm:w-10" role="img" aria-label="Penguin waddling">
      <ellipse cx="22" cy="58" rx="13" ry="1.800" fill="#000" opacity=".3" />
      <g className="santa-leg santa-leg-a"><path d="M13 52h9l2 5h-14z" fill="#ff9d1c" /></g>
      <g className="santa-leg santa-leg-b"><path d="M22 52h9l3 5H20z" fill="#ff9d1c" /></g>
      <g className="santa-arm"><path d="M7 26c-6 8-5 18-1 24 4-3 6-13 5-22z" fill="#1c2430" /></g>
      <path d="M37 26c6 8 5 18 1 24-4-3-6-13-5-22z" fill="#1c2430" />
      <path d="M22 4c-9 0-14 8-14 20 0 16 5 29 14 29s14-13 14-29C36 12 31 4 22 4z" fill="#1c2430" />
      <path d="M22 18c-6 0-9 8-9 18 0 9 3 16 9 16s9-7 9-16c0-10-3-18-9-18z" fill="#f4f7fb" />
      <circle cx="17" cy="17" r="2.800" fill="#fff" /><circle cx="27" cy="17" r="2.800" fill="#fff" /><circle cx="17.500" cy="17.500" r="1.300" fill="#111" /><circle cx="26.500" cy="17.500" r="1.300" fill="#111" />
      <path d="M18.500 21.500c2-1.500 5-1.500 7 0l-3.500 4.500z" fill="#ff9d1c" />
      <path d="M12 10c3-5 17-5 20 0-4-2-16-2-20 0z" fill="#d4181f" /><circle cx="22" cy="3.500" r="2.200" fill="#fff" />
    </svg>
  );
}

/**
 * Santa running with friends. If the admin uploads a real transparent Santa picture it is used instead of the drawing.
 * The whole group is switchable: showSanta (Santa) and showSantaFriends (snowman + penguin).
 */
export function WalkingSanta({ speed, imageUrl = "", friends = true }: { speed: number; imageUrl?: string; friends?: boolean }) {
  const img = safeSrc(imageUrl);
  return (
    <div className="season-santa-trek" style={{ animationDuration: motionDuration(speed, 34) }}>
      <div className="season-santa-flip" style={{ animationDuration: motionDuration(speed, 34) }}>
        <div className="season-santa-body flex items-end gap-1 sm:gap-2" style={{ animationDuration: `${Math.max(0.28, 0.5 / Math.max(0.5, speed))}s` }}>
          {friends ? <Penguin /> : null}
          {friends ? <Snowman /> : null}
          {img ? <img src={img} alt="Santa running" className="santa-photo h-20 w-auto max-w-[9rem] object-contain sm:h-28" /> : <SantaFigure />}
        </div>
      </div>
    </div>
  );
}

export function SeasonalOverlay({ settings, fullPage = false, snowOnly = false }: { settings: StoreSettings; fullPage?: boolean; snowOnly?: boolean }) {
  const speed = settings.animationSpeed || 0.65;
  const showSanta = settings.showSanta && !snowOnly;
  const season = settings.showSnow ? resolveActiveSeason(settings) : null; // showSnow = master switch for the season layer
  if (!season && !showSanta) return null;

  return (
    <>
      <div
        className={`pointer-events-none ${fullPage ? "fixed inset-0 z-0" : "absolute inset-0 z-0"} overflow-hidden`}
        aria-hidden="true"
        style={{ "--season-speed": String(speed) } as CSSProperties}
      >
        {season ? <SeasonCanvas season={season} speed={speed} className={fullPage ? "opacity-60" : "opacity-90"} /> : null}
      </div>
      {showSanta ? (
        <div className={`pointer-events-none ${fullPage ? "fixed inset-0 z-20" : "absolute inset-0 z-20"} overflow-hidden`} aria-hidden="true">
          <WalkingSanta speed={speed} imageUrl={settings.santaImageUrl} friends={settings.showSantaFriends !== false} />
        </div>
      ) : null}
    </>
  );
}

export function StoreLoading({
  logoUrl,
  storeName,
  message,
  showSnow = true,
  showSanta = true,
  santaImageUrl = "",
  showSantaFriends = true,
  seasonMode = "auto",
  animationSpeed = 0.65,
  ambientSoundUrl = "",
  ambientOn = true,
  ambientVolumePct = 100,
  durationMs = 7000,
}: {
  logoUrl?: string;
  storeName?: string;
  message?: string;
  showSnow?: boolean;
  showSanta?: boolean;
  santaImageUrl?: string;
  showSantaFriends?: boolean;
  seasonMode?: StoreSettings["seasonMode"];
  animationSpeed?: number;
  ambientSoundUrl?: string;
  ambientOn?: boolean;
  ambientVolumePct?: number;
  durationMs?: number;
}) {
  const [logo, setLogo] = useState(safeSrc(logoUrl || FALLBACK_LOGO) || FALLBACK_LOGO);
  const [logoFailed, setLogoFailed] = useState(false);
  useEffect(() => {
    setLogo(safeSrc(logoUrl || FALLBACK_LOGO) || FALLBACK_LOGO);
    setLogoFailed(false);
  }, [logoUrl]);
  const settings = {
    showSnow,
    showSanta,
    showSantaFriends,
    santaImageUrl,
    seasonMode,
    showLoader: true,
    animationSpeed,
  } as StoreSettings;

  // Percentage and status line follow the real splash duration.
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setPct(Math.round((1 - Math.pow(1 - t, 2.2)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [durationMs]);
  const steps = ["Booting secure connection", "Loading panels", "Checking availability", "Syncing prices", "Almost ready"];
  const step = steps[Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length))];
  const name = storeName || "NOIZY CHEAT";

  return (
    <div className="cyber-grid scanlines relative grid min-h-screen place-items-center overflow-hidden px-4">
      <SeasonalOverlay settings={settings} fullPage />
      <AmbientSound src={ambientSoundUrl} on={ambientOn} volumePct={ambientVolumePct} />
      <h1 className="sr-only">NOIZY CHEAT Sri Lanka Mobile Panel Store</h1>
      <h2 className="sr-only">Trusted iOS and Android panels with clear LKR prices</h2>
      <div className="relative z-10 w-full max-w-sm text-center">
        <div className="loader-orbit mx-auto grid h-40 w-40 place-items-center sm:h-44 sm:w-44">
          <span className="loader-ring loader-ring-a" />
          <span className="loader-ring loader-ring-b" />
          <span className="loader-dot" />
          <div className="relative grid h-28 w-28 place-items-center rounded-2xl border border-brand/50 bg-black p-2 shadow-[0_0_60px_rgba(255,26,26,0.35)]">
            {!logoFailed ? (
              <img
                src={logo}
                alt={name}
                onError={() => {
                  if (logo !== FALLBACK_LOGO) setLogo(FALLBACK_LOGO);
                  else setLogoFailed(true);
                }}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <span className="font-display text-5xl font-bold text-brand">N</span>
            )}
          </div>
        </div>
        <div className="glitch mt-6 block font-display text-2xl font-bold tracking-[0.35em] text-white" data-text={name.toUpperCase()}>
          {name.toUpperCase()}
        </div>
        <div className="mx-auto mt-6 h-2 w-64 max-w-full overflow-hidden rounded-full border border-brand/30 bg-black/60">
          <span className="loading-fill block h-full origin-left rounded-full bg-gradient-to-r from-brand to-[#ff7a7a]" style={{ animationDuration: `${durationMs}ms` }} />
        </div>
        <div className="mx-auto mt-3 flex w-64 max-w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
          <span aria-live="polite">{step}…</span>
          <span className="text-brand">{pct}%</span>
        </div>
        {message ? <p className="mt-4 text-xs text-fg-muted">{message}</p> : null}
      </div>
    </div>
  );
}
