import { useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { articleIndexes } from "../../data/articles";
import { sections, seoPages, services } from "../../data/content";
import { PLANS, PRICES, usd } from "../../data/pricing.ts";
import { useStaggerIn } from "../../hooks/useStaggerIn";
import MetaRow from "../ui/MetaRow";
import Tray from "../ui/Tray";

export default function Services() {
  const ref = useRef(null);
  useStaggerIn(ref);

  return (
    <section ref={ref} id="services" className="relative px-[var(--gutter)] py-16 md:py-24" aria-labelledby="services-h">
      <div className="mx-auto max-w-[1600px]">
        <MetaRow left={sections.services.meta[0]} right={sections.services.meta[1]} />
        <h2 id="services-h" className="card-title mt-8 text-[clamp(2rem,4.6vw,3.8rem)] md:mt-10">
          What I edit
        </h2>

        <Tray className="mt-8 md:mt-10">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6">
            {services.map((service, i) => (
              <li key={service.title} data-card className="paper-card flex flex-col justify-between gap-6 p-5 md:p-7">
                <span className="mono-label">
                  Service # <b className="font-bold text-ink">{String(i + 1).padStart(2, "0")}</b>
                </span>
                <div>
                  <h3 className="card-title text-[clamp(1.5rem,2.4vw,2.2rem)]">{service.title}</h3>
                  <p className="mt-2">{service.text}</p>
                </div>
              </li>
            ))}

            <li data-card className="paper-card flex flex-col justify-between gap-4 !border-orange-deep/30 !bg-orange p-6 text-ink sm:col-span-2 md:p-8 lg:col-span-3">
              <span className="mono-label text-ink">
                <b className="font-bold">Prices</b> · USD
              </span>
              <div>
                <p className="card-title text-[clamp(1.4rem,2.2vw,2rem)]">
                  Reels from {usd(PRICES.shortClean)} · YouTube from {usd(PRICES.youtube)} · Ads from {usd(PRICES.ad)}
                </p>
                <p className="mt-2 font-semibold">
                  Monthly plans from {usd(PLANS[0].price)}. I can quote in your currency.{" "}
                  <a href="#plans" className="underline decoration-2 underline-offset-4">
                    See the plans
                  </a>
                </p>
              </div>
            </li>
          </ul>
        </Tray>

        <nav aria-label="Service details" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="mono-label">More detail</span>
          {[...seoPages.filter((p) => !p.footerOnly), ...articleIndexes].map((page) => (
            <a key={page.slug} href={`/${page.slug}/`} className="inline-flex items-center gap-1 font-bold text-ink underline decoration-orange decoration-2 underline-offset-4">
              {page.nav} <FiArrowUpRight />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
