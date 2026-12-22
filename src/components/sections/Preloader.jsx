import { useLayoutEffect, useState } from "react";
import { profile, slate } from "../../data/content";
import { finishIntro } from "../../lib/intro";
import TornEdge from "../ui/TornEdge";

export const SEEN_KEY = "as-preloaded";
// Total time on screen (ms) — the CSS in index.css runs the same timeline.
const HANDOFF = 550;
const GONE = 950;

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // storage blocked — the slate just shows again next visit
  }
}

// "Slate": a short clapperboard flash, shown once per visit and under a second.
// It runs on CSS alone (see [data-preloader] in index.css), so it never waits
// for JavaScript and never holds the page. A tiny inline script in index.html
// adds `intro-seen` to <html> on repeat visits, which hides it before paint.
// Reduced motion hides it too.
export default function Preloader() {
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const skip =
      document.documentElement.classList.contains("intro-seen") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    markSeen();
    if (skip) {
      finishIntro();
      setDone(true);
      return undefined;
    }
    const handoff = setTimeout(finishIntro, HANDOFF);
    const gone = setTimeout(() => setDone(true), GONE);
    return () => {
      clearTimeout(handoff);
      clearTimeout(gone);
    };
  }, []);

  if (done) return null;

  return (
    <div data-preloader className="fixed inset-0 z-[400]" aria-hidden="true">
      <div data-sheet className="absolute inset-0 bg-paper drop-shadow-[0_18px_30px_rgb(0_0_0/0.35)]">
        <TornEdge color="var(--paper)" fiber="var(--paper-2)" side="bottom" seed={11} scrub={false} />
        <div className="relative grid h-full place-items-center px-[var(--gutter)]">
          <div data-slate className="w-[min(460px,100%)]">
            <div data-stick className="slate-stripes h-10 origin-bottom-left rounded-t-[6px] border-2 border-ink md:h-12" />
            <div className="slate-stripes mt-1 h-10 border-2 border-ink md:h-12" />
            <div className="rounded-b-[10px] border-2 border-t-0 border-ink bg-paper-2 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)]">
              <dl className="grid grid-cols-6 font-mono uppercase text-ink">
                {slate.map(([k, v], i) => (
                  <div key={k} className={`border-b-2 border-ink px-4 py-2.5 ${i < 2 ? "col-span-3" : "col-span-2"} ${[0, 2, 3].includes(i) ? "border-r-2" : ""}`}>
                    <dt className="text-[10px] font-semibold tracking-[0.2em] text-ink-2">{k}</dt>
                    <dd className="text-[clamp(0.95rem,2.4vw,1.35rem)] font-semibold leading-tight">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="flex items-end justify-between gap-4 px-4 py-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-2">{profile.name}</span>
                <span className="font-mono text-[clamp(1.3rem,5vw,2.2rem)] font-medium leading-none tabular-nums text-ink">00:00:01:00</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
