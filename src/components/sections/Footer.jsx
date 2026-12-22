import { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import { articleIndexes } from "../../data/articles";
import { navLinks, profile, seoPages } from "../../data/content";
import EndCredits from "../ui/EndCredits";
import TornEdge from "../ui/TornEdge";
import Wordmark from "../ui/Wordmark";

function useClock(timeZone) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return "--:--:--";
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
}

// `base`: "/" on the landing pages, so section links point back to the home page.
export default function Footer({ base = "" }) {
  const time = useClock(profile.timezone);

  return (
    <footer className="on-ink relative overflow-hidden bg-ink px-[var(--gutter)] pt-16 text-paper-2 md:pt-24">
      <TornEdge color="var(--ink)" side="top" seed={13} />

      <div className="mx-auto grid max-w-[1600px] gap-10 md:grid-cols-3">
        <div>
          <a href={`${base || "/"}#top`} className="mb-8 inline-block text-paper-2 transition-colors hover:text-orange" aria-label={`${profile.name} — home`}>
            <Wordmark className="text-3xl md:text-4xl" />
          </a>
          <p className="mono-label">Local time — Sri Lanka</p>
          <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-paper-2 md:text-4xl" aria-live="off">
            {time} <span className="text-base text-paper-2/60">GMT+5:30</span>
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={`${base}${link.href}`} className="inline-block py-1 text-paper-2/80 transition-colors hover:text-orange">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Services">
            <p className="mono-label mb-2">Services</p>
            <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
              {[...seoPages, ...articleIndexes].map((page) => (
                <li key={page.slug}>
                  <a href={`/${page.slug}/`} className="inline-block py-1 text-paper-2/80 transition-colors hover:text-orange">
                    {page.nav}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <a href="#top" className="pill pill-outline pill-sm">
            Back to top <FiArrowUp />
          </a>
          <p className="mono-label">© 2026 {profile.name}</p>
        </div>
      </div>

      <EndCredits />

      <p
        className="display pointer-events-none mt-0 select-none whitespace-nowrap text-center text-paper-2 [font-size:clamp(3rem,12vw,20rem)] [margin-bottom:-0.17em] md:mt-20"
        aria-hidden="true"
      >
        {profile.name}
      </p>
    </footer>
  );
}
