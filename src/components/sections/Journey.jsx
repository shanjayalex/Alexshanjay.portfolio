import { useRef } from "react";
import { journey, sections } from "../../data/content";
import { useGsap } from "../../hooks/useGsap";
import { gsap, MOTION } from "../../lib/gsap";
import { fitLength } from "../../lib/type";
import MetaRow from "../ui/MetaRow";

// A film strip: each entry is a frame with sprocket holes. Outlined year
// numbers fill with ink as each frame scrolls through; the current role
// gets a NOW stamp.
export default function Journey() {
  const ref = useRef(null);

  useGsap(ref, (mm, el) => {
    mm.add(MOTION, () => {
      el.querySelectorAll("[data-entry]").forEach((entry) => {
        gsap.fromTo(
          entry.querySelector("[data-fill]"),
          { clipPath: "inset(100% 0 0 0)" },
          { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { trigger: entry, start: "top 85%", end: "top 45%", scrub: true } },
        );
        gsap.from(entry.querySelector("[data-body]"), {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: entry, start: "top 80%", once: true },
        });
        const stamp = entry.querySelector("[data-stamp]");
        if (stamp) {
          gsap.from(stamp, {
            scale: 1.6,
            autoAlpha: 0,
            duration: 0.3,
            ease: "back.out(2)",
            scrollTrigger: { trigger: entry, start: "top 70%", once: true },
          });
        }
      });
    });
  });

  return (
    <section ref={ref} id="journey" className="relative px-[var(--gutter)] pb-16 md:pb-24" aria-labelledby="journey-h">
      <div className="mx-auto max-w-[1600px]">
        <MetaRow left={sections.journey.meta[0]} right={sections.journey.tag} />
        <h2 id="journey-h" className="card-title mt-6 text-[clamp(1.8rem,3.6vw,3rem)]">
          My journey
        </h2>

        <ol className="mt-8 bg-ink py-1.5 md:mt-10">
          {journey.map((item, i) => (
            <li
              key={`${item.org}-${item.role}`}
              data-entry
              className="film-frame grid gap-2 border-y-[6px] border-ink bg-paper py-5 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] md:items-center md:gap-10 md:py-6"
            >
              <div className="relative max-w-[460px] @container [&_.journey-year]:![font-size:min(4.6rem,calc(100cqw/(var(--len,4)*0.9)))]" style={{ "--len": fitLength(item.year) }}>
                <span className="journey-year display outline-text block whitespace-nowrap" aria-hidden="true">
                  {item.year}
                </span>
                <span data-fill className="journey-year display absolute inset-0 block whitespace-nowrap">
                  {item.year}
                </span>
              </div>

              <div data-body className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`chip ${item.kind === "Education" ? "" : "is-orange"}`}>{item.kind}</span>
                  <span className="mono-label">FR {String(i + 1).padStart(3, "0")}</span>
                  {item.current && (
                    <span data-stamp className="now-stamp text-lg">
                      Now
                    </span>
                  )}
                </div>
                <h3 className="card-title text-[clamp(1.25rem,2vw,1.8rem)]">
                  {item.role} <span className="serif-italic font-normal text-ink-2">· {item.org}</span>
                </h3>
                {item.text && <p className="max-w-lg text-[15px]">{item.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
