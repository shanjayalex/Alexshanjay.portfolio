import { FiArrowUpRight, FiCheck, FiFilm, FiInstagram, FiPenTool, FiZap } from "react-icons/fi";
import { math } from "../../data/content";
import { PLANS, usd } from "../../data/pricing.ts";
import Tray from "../ui/Tray";

const ICONS = [FiFilm, FiZap, FiPenTool, FiInstagram];
const from = Math.min(...PLANS.filter((p) => p.price).map((p) => p.price));

// What a content team would cost to hire, vs one person on one monthly plan.
export default function TheMath() {
  return (
    <section id="math" className="px-[var(--gutter)] py-16 md:py-24" aria-labelledby="math-h">
      <div className="mx-auto grid max-w-[1400px] items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <span className="inline-flex rounded-full border border-ink/20 px-4 py-1.5 text-[15px] font-semibold text-ink">{math.kicker}</span>
          <h2 id="math-h" className="card-title mt-5 text-[clamp(1.9rem,3.8vw,3.2rem)]">
            {math.title} {math.inHouseCost ? <>That costs {math.inHouseCost}.</> : <span className="text-ink-2">That's four hires.</span>}
          </h2>
          <p className="mt-5 max-w-xl text-[clamp(1.05rem,1.5vw,1.25rem)]">
            {math.costWords} {math.me}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#book" className="pill pill-orange min-h-[52px] px-6">
              Start a project <FiArrowUpRight />
            </a>
            <a href="#plans" className="pill pill-outline min-h-[52px] px-6">
              Plans from {usd(from)}/month
            </a>
          </div>
        </div>

        <Tray className="overflow-hidden px-4 py-10 sm:px-10 sm:py-12">
          <div className="mx-auto max-w-[380px]">
          <p className="relative z-10 -mb-3 ml-[-6px] inline-block -rotate-3 rounded-full bg-paper-2/90 px-4 py-1.5 text-[15px] font-semibold text-ink-2 line-through decoration-2 shadow-sm">
            In-house team · {math.inHouseCost ?? `${math.team.length} hires`}
          </p>
          <div className="paper-card relative p-6 pt-8 sm:p-7 sm:pt-9">
            <p className="card-title text-xl">Your content team</p>
            <ul className="mt-4 space-y-3">
              {math.team.map((role, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <li key={role} className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 bg-paper text-ink" aria-hidden="true">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="flex-1 text-[17px] font-semibold text-ink">{role}</span>
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-orange text-ink" aria-label="Included">
                      <FiCheck className="h-4 w-4" />
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 border-t border-ink/10 pt-4 text-[15px] text-ink-2">One person · one monthly plan · from {usd(from)}</p>
          </div>
          <p className="relative z-10 -mt-3 mr-[-10px] ml-auto w-fit rotate-3 rounded-full bg-orange px-5 py-2 text-[17px] font-bold text-ink shadow-md">{math.tag}</p>
          </div>
        </Tray>
      </div>
    </section>
  );
}
