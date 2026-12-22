import { useRef } from "react";
import { profile, sections, site, tools } from "../../data/content";
import { useGsap } from "../../hooks/useGsap";
import { gsap, MOTION, SplitText, WIDE_MOTION } from "../../lib/gsap";
import Marquee from "../ui/Marquee";
import SectionHeader from "../ui/SectionHeader";

function Polaroid() {
  return (
    <figure data-polaroid className="relative mx-auto w-full max-w-[420px] -rotate-3 bg-white p-3 pb-14 shadow-[0_40px_70px_-30px_rgb(0_0_0/0.55),0_6px_14px_-6px_rgb(0_0_0/0.2)] md:p-4 md:pb-16">
      <span className="tape -left-8 top-5 -rotate-[38deg]" aria-hidden="true" />
      <span className="tape -right-8 bottom-24 -rotate-[38deg]" aria-hidden="true" />
      <div data-photo className="relative z-[1] aspect-[4/5] overflow-hidden bg-paper">
        <img
          src={profile.photo}
          srcSet={`${profile.photoSmall} 640w, ${profile.photo} 1100w`}
          sizes="(min-width: 768px) 400px, 90vw"
          alt={profile.photoAlt}
          width="1100"
          height="1100"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[50%_18%]"
        />
      </div>
      <figcaption className="serif-italic absolute inset-x-0 bottom-3 text-center text-2xl text-ink md:bottom-4">
        {profile.name.split(" ")[0]} — {profile.location.split(",")[0]}, 2026
      </figcaption>
    </figure>
  );
}

export default function About() {
  const ref = useRef(null);

  useGsap(ref, (mm, el) => {
    mm.add(MOTION, () => {
      SplitText.create(el.querySelector("[data-bio]"), {
        type: "lines",
        mask: "lines",
        aria: "none",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 105,
            stagger: 0.08,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: self.elements[0], start: "top 85%", once: true },
          }),
      });

      gsap.fromTo(
        "[data-polaroid]",
        { y: 80, rotate: 4 },
        { y: -20, rotate: -3, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true } },
      );
    });

    // Portrait flight: the photo slides in from the left edge, already scaled,
    // and settles into the polaroid frame as the frame scrolls into view.
    mm.add(WIDE_MOTION, () => {
      const photo = el.querySelector("[data-photo]");
      const column = el.querySelector("[data-polaroid-col]");
      gsap.fromTo(
        photo,
        { x: () => -(column.getBoundingClientRect().left + column.offsetWidth * 0.75), y: -60, scale: 1.3, rotate: 3 },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          ease: "power2.out",
          immediateRender: true,
          scrollTrigger: { trigger: "[data-polaroid]", start: "top bottom", end: "top 40%", scrub: 0.6, invalidateOnRefresh: true },
        },
      );
    });
  });

  return (
    <section ref={ref} id="about" className="relative py-16 md:py-24">
      <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
        <SectionHeader {...sections.about} />

        <div className="mt-14 grid gap-16 md:mt-20 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
          <div data-polaroid-col className="self-start">
            <Polaroid />
          </div>

          <div>
            <p data-bio className="text-[clamp(1.35rem,2.3vw,2rem)] font-medium leading-[1.35] tracking-[-0.01em] text-ink">
              {profile.bio}
            </p>
            <p className="mt-6 max-w-2xl text-[17px] md:text-lg">{profile.bioMore}</p>

            <p className="mt-8 max-w-2xl border-l-2 border-orange pl-5 text-[17px] md:text-lg">
              <strong className="font-bold text-ink">{site.summary}</strong> {site.summaryMore}
            </p>

          </div>
        </div>
      </div>

      <div className="mt-14 md:mt-20">
        <p className="mono-label mb-3 px-[var(--gutter)]">
          <b className="font-bold">Toolkit</b> · scroll faster, it speeds up
        </p>
        <Marquee items={tools.flatMap((t) => t.items)} />
        <dl className="mx-auto grid max-w-[1600px] gap-x-10 gap-y-3 px-[var(--gutter)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((t) => (
            <div key={t.group} className="border-t border-ink/15 pt-3">
              <dt className="mono-label">
                <b className="font-bold">{t.group}</b>
              </dt>
              <dd className="mt-1 text-[15px] text-ink">{t.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
