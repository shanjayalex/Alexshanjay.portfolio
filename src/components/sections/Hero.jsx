import { useRef } from "react";
import { FiArrowDown, FiArrowRight } from "react-icons/fi";
import { hero, profile, videos } from "../../data/content";
import { useGsap } from "../../hooks/useGsap";
import { gsap, MOTION } from "../../lib/gsap";
import { onIntroDone } from "../../lib/intro";
import { useLightbox } from "../../lib/lightbox";
import HeroPlayer from "../ui/HeroPlayer";
import MagneticButton from "../ui/MagneticButton";
import Tray from "../ui/Tray";
import VideoCard from "../ui/VideoCard";

// Hand-drawn orange underline under "worldwide".
function Underline() {
  return (
    <svg viewBox="0 0 300 18" preserveAspectRatio="none" className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-full text-orange" aria-hidden="true">
      <path d="M3 13C60 5 140 3 297 8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

// First screen: what I do (the real <h1>), the two next steps, and one
// strong edit. On a 375 × 812 phone the headline, the main button and the
// top of the video all sit above the fold.
export default function Hero() {
  const ref = useRef(null);
  const { open } = useLightbox();
  const rowVideos = videos.filter((v) => v.id !== hero.videoId).slice(0, 3);
  const words = hero.headline.split(" ");
  const last = words.pop();

  // Text stays visible from the first paint (it's the LCP); only the cards ease in.
  useGsap(ref, (mm, el) => {
    mm.add(MOTION, () => {
      const cards = el.querySelectorAll("[data-card]");
      gsap.set(cards, { y: 40, autoAlpha: 0 });
      const intro = gsap.timeline({ paused: true }).to(cards, { y: 0, autoAlpha: 1, stagger: 0.07, duration: 1, ease: "expo.out" });
      return onIntroDone(() => intro.play());
    });
  });

  return (
    <section ref={ref} id="top" className="relative px-[var(--gutter)] pb-14 pt-[calc(var(--nav-h)+24px)] md:pb-20 md:pt-[calc(var(--nav-h)+48px)]">
      <div className="mx-auto grid max-w-[1400px] items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14">
        <div>
          <p className="mono-label">
            <b className="font-bold text-ink">{profile.name}</b> · Remote video editor
          </p>
          <h1 className="card-title mt-3 text-[clamp(2.1rem,9.4vw,4.2rem)] !leading-[0.98] tracking-[-0.035em]">
            {words.join(" ")}{" "}
            <span className="relative inline-block whitespace-nowrap">
              {last}
              <Underline />
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-[1.5] text-ink-2 md:mt-6 md:text-xl">{hero.subline}</p>
          <div className="mt-5 flex flex-wrap gap-2.5 md:mt-8 md:gap-3">
            <MagneticButton href={hero.primary.href} className="pill pill-orange max-sm:!px-4" data-track="hero_build_plan">
              {hero.primary.label} <FiArrowRight className="max-[400px]:hidden" />
            </MagneticButton>
            <MagneticButton href={hero.secondary.href} className="pill pill-outline max-sm:!px-4">
              {hero.secondary.label} <FiArrowDown className="max-[400px]:hidden" />
            </MagneticButton>
          </div>
        </div>

        <figure>
          <Tray className="!p-2 sm:!p-3">
            <div className="paper-card !rounded-[16px] p-2 sm:p-2.5">
              <HeroPlayer id={hero.videoId} title={hero.videoTitle} poster={hero.poster} poster640={hero.poster640} clip={hero.clip} />
            </div>
          </Tray>
          <figcaption className="mono-label mt-3 flex justify-between gap-4">
            <span>
              <b className="font-bold text-ink">{hero.videoLabel}</b> · {hero.videoTitle}
            </span>
            <span className="hidden sm:inline">16:9</span>
          </figcaption>
        </figure>
      </div>

      <div className="mx-auto mt-12 max-w-[1400px] md:mt-16">
        <p className="mono-label mb-3">
          <b className="font-bold text-ink">Latest edits</b>
        </p>
        <Tray className="swipe-row lg:grid lg:grid-cols-3 lg:gap-5">
          {rowVideos.map((video, i) => (
            <VideoCard key={video.id} video={video} number={i + 1} variant="compact" onOpen={() => open({ kind: "video", items: videos, index: i })} />
          ))}
        </Tray>
      </div>
    </section>
  );
}
