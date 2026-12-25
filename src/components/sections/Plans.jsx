import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowRight, FiCheck, FiSliders } from "react-icons/fi";
import { sections } from "../../data/content";
import { EMPTY, INCLUDED, PLANS, PRICE_LIST, PRICES, TEAM_PLANS, fromParams, toParams, usd } from "../../data/pricing.ts";
import { useStaggerIn } from "../../hooks/useStaggerIn";
import { ScrollTrigger } from "../../lib/gsap";
import { track } from "../../lib/track";
import PlanBuilder from "../ui/PlanBuilder";
import SectionHeader from "../ui/SectionHeader";
import Tray from "../ui/Tray";

function PlanCard({ plan, onChoose, onCustomise }) {
  const custom = plan.price === null;
  return (
    <li
      data-card
      className={`paper-card flex flex-col p-5 md:p-6 ${plan.highlight ? "!border-2 !border-orange-deep ring-4 ring-orange/25" : ""}`}
      aria-labelledby={`plan-${plan.id}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id={`plan-${plan.id}`} className="card-title text-2xl">
          {plan.name}
        </h3>
        {plan.highlight && <span className="chip is-orange">Recommended</span>}
      </div>
      <p className="mt-3">
        {custom ? (
          <span className="card-title text-[2.2rem]">Live estimate</span>
        ) : (
          <>
            <span className="card-title text-[2.8rem] tabular-nums">{usd(plan.price)}</span>
            <span className="font-semibold text-ink-2"> /month</span>
          </>
        )}
      </p>
      <p className="mono-label mt-1">{custom ? "You choose" : "Each month"}</p>
      <ul className="mt-4 flex-1 space-y-2 text-[15px] text-ink">
        {plan.items.map((item) => (
          <li key={item} className="flex gap-2">
            <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {item}
          </li>
        ))}
        {!custom &&
          INCLUDED.map((item) => (
            <li key={item} className="flex gap-2 text-ink-2">
              <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {item}
            </li>
          ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2">
        {custom ? (
          <button type="button" onClick={() => onCustomise(plan)} className="pill pill-orange">
            Build your plan <FiArrowRight />
          </button>
        ) : (
          <>
            <button type="button" onClick={() => onChoose(plan)} className={`pill ${plan.highlight ? "pill-orange" : "pill-outline"}`} aria-label={`Choose the ${plan.name} plan`}>
              Choose this plan
            </button>
            <button type="button" onClick={() => onCustomise(plan)} className="pill pill-outline !border-ink/25" aria-label={`Customise the ${plan.name} plan`}>
              <FiSliders /> Customise
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function TeamPackages() {
  return (
    <div className="mt-14 md:mt-20">
      <p className="mono-label">
        <b className="font-bold text-ink">Content team packages</b> · Editing + Instagram + design
      </p>
      <h3 className="card-title mt-3 text-[clamp(1.6rem,3vw,2.4rem)]">Your whole content team, one monthly price</h3>
      <p className="mt-3 max-w-2xl text-lg">For brands that post every day: video editing, Instagram management and design together. Minimum 3 months.</p>
      <Tray className="mt-6">
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4 xl:gap-5">
          {TEAM_PLANS.map((plan) => (
            <li key={plan.id} data-card className="paper-card flex flex-col p-5 md:p-6" aria-labelledby={`team-${plan.id}`}>
              <h4 id={`team-${plan.id}`} className="card-title text-2xl">
                {plan.name}
              </h4>
              <p className="mt-3">
                <span className="card-title text-[2.6rem] tabular-nums">{usd(plan.price)}</span>
                <span className="font-semibold text-ink-2"> /month</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-[15px] text-ink">
                {plan.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {item}
                  </li>
                ))}
                {INCLUDED.map((item) => (
                  <li key={item} className="flex gap-2 text-ink-2">
                    <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
              <a
                href="#book"
                data-book
                data-book-package={plan.id}
                onClick={() => track("plan_chosen", { plan: plan.id, price: plan.price })}
                className="pill pill-orange mt-6 justify-center"
                aria-label={`Choose the ${plan.name} package`}
              >
                Choose this package <FiArrowRight />
              </a>
            </li>
          ))}
        </ul>
      </Tray>
    </div>
  );
}

export default function Plans() {
  const ref = useRef(null);
  const [builder, setBuilder] = useState(null); // null | { selection, focusDetails, key }
  useStaggerIn(ref);

  const open = useCallback((selection, focusDetails) => {
    setBuilder({ selection: { ...selection }, focusDetails, key: Date.now() });
  }, []);

  // A shared link (?builder=1&s=8…) opens the builder with that selection.
  useEffect(() => {
    const shared = fromParams(new URLSearchParams(window.location.search));
    if (shared) open(shared, false);
  }, [open]);

  // Keep the selection in the URL so it can be shared.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.search = builder ? toParams(builder.selection).toString() : "";
    if (builder) url.hash = "plans";
    history.replaceState(null, "", url);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [builder]);

  function choose(plan) {
    track("plan_chosen", { plan: plan.id, price: plan.price });
    open(plan.selection, true);
  }

  function customise(plan) {
    track("builder_opened", { from: plan.id });
    open(plan.id === "custom" ? EMPTY : plan.selection, false);
  }

  return (
    <section ref={ref} id="plans" className="relative px-[var(--gutter)] py-20 md:py-28" aria-labelledby="plans-h">
      <div className="mx-auto max-w-[1600px]">
        <SectionHeader {...sections.plans} id="plans-h" />

        <p className="mt-8 max-w-2xl text-lg text-ink md:mt-12 md:text-xl">
          Pick a monthly plan, or build your own and see the price as you go. Prices in US dollars. I can quote in your currency.
        </p>

        <Tray className="mt-8">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4 xl:gap-5">
            {PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onChoose={choose} onCustomise={customise} />
            ))}
          </ul>
        </Tray>

        <p className="mt-5 text-[15px] text-ink-2">
          Every plan includes {INCLUDED.map((s) => s.toLowerCase()).join(" and ")}. One-off edits start at {usd(PRICES.shortClean)}.
        </p>

        <TeamPackages />

        <details className="group mt-6 border-y border-ink/20">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold text-ink [&::-webkit-details-marker]:hidden">
            See every price
            <span className="text-2xl transition-transform group-open:rotate-45" aria-hidden="true">
              +
            </span>
          </summary>
          <dl className="pb-4">
            {PRICE_LIST.map((row) => (
              <div key={row.key} className="flex flex-col justify-between gap-1 border-t border-ink/10 py-3 sm:flex-row sm:items-baseline sm:gap-8">
                <dt>
                  <span className="font-semibold text-ink">{row.name}</span>
                  <span className="block text-[15px] text-ink-2">{row.detail}</span>
                </dt>
                <dd className="card-title shrink-0 text-xl tabular-nums">{usd(PRICES[row.key])}</dd>
              </div>
            ))}
          </dl>
          <p className="pb-4 text-[15px] text-ink-2">Monthly with 4 or more videos: 10% off. Priority delivery +25%, rush +40%. Totals round to the nearest $5.</p>
        </details>

        {builder && (
          <div className="mt-10">
            <PlanBuilder
              key={builder.key}
              selection={builder.selection}
              focusDetails={builder.focusDetails}
              onChange={(selection) => setBuilder((b) => ({ ...b, selection }))}
              onClose={() => {
                setBuilder(null);
                document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
