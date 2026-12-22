import { MotionConfig } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { articleIndexes, articlesOf } from "../data/articles";
import { profile } from "../data/content";
import { PLANS, usd } from "../data/pricing.ts";
import Contact from "../components/sections/Contact";
import Footer from "../components/sections/Footer";
import Nav from "../components/sections/Nav";
import LightboxProvider from "../components/ui/Lightbox";
import Tray from "../components/ui/Tray";
import WhatsAppFab from "../components/ui/WhatsAppFab";
import WorkGrid from "../components/ui/WorkGrid";

const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Shell({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <LightboxProvider>
        <Nav base="/" />
        <main className="overflow-x-clip">
          {children}
          <Contact />
        </main>
        <Footer base="/" />
        <WhatsAppFab />
        <div className="grain" aria-hidden="true" />
      </LightboxProvider>
    </MotionConfig>
  );
}

function Crumbs({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="mono-label mb-6">
      <ol className="flex flex-wrap gap-2">
        {trail.map(([name, href]) => (
          <li key={name}>
            {href ? (
              <>
                <a href={href} className="underline decoration-ink/30 underline-offset-4 hover:text-ink">
                  {name}
                </a>{" "}
                /
              </>
            ) : (
              <b aria-current="page" className="font-bold">
                {name}
              </b>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ArticleCard({ a }) {
  return (
    <li>
      <a href={`/${a.slug}/`} className="paper-card is-interactive flex h-full flex-col justify-between gap-6 p-6 md:p-8">
        <div>
          <p className="mono-label">{a.kind === "case" ? "Case study" : longDate(a.date)}</p>
          <h3 className="card-title mt-2 text-[clamp(1.3rem,2vw,1.7rem)]">{a.headline}</h3>
          <p className="mt-3 text-[15px]">{a.description}</p>
        </div>
        <span className="inline-flex items-center gap-1 font-bold text-ink">
          {a.kind === "case" ? "Read the case study" : "Read the guide"} <FiArrowUpRight />
        </span>
      </a>
    </li>
  );
}

// /case-studies/ and /blog/
export function IndexPage({ page }) {
  const list = articlesOf(page.of);
  return (
    <Shell>
      <section className="px-[var(--gutter)] pb-20 pt-[calc(var(--nav-h)+36px)] md:pb-28 md:pt-[calc(var(--nav-h)+52px)]">
        <div className="mx-auto max-w-[1400px]">
          <Crumbs trail={[["Home", "/"], [page.nav]]} />
          <h1 className="card-title text-[clamp(2.4rem,6vw,5rem)]">{page.headline}</h1>
          <p className="mt-4 max-w-2xl text-[clamp(1.1rem,1.6vw,1.35rem)] font-medium text-ink">{page.lead}</p>
          <Tray className="mt-10">
            <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {list.map((a) => (
                <ArticleCard key={a.slug} a={a} />
              ))}
            </ul>
          </Tray>
        </div>
      </section>
    </Shell>
  );
}

// One case study or blog post.
export default function ArticlePage({ page }) {
  const parent = articleIndexes.find((i) => i.of === page.kind);
  const plan = PLANS.find((p) => p.id === page.plan);
  const more = articlesOf(page.kind).filter((a) => a.slug !== page.slug);
  const isCase = page.kind === "case";

  return (
    <Shell>
      <article>
        <header className="px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+36px)] md:pb-14 md:pt-[calc(var(--nav-h)+52px)]">
          <div className="mx-auto max-w-[1100px]">
            <Crumbs trail={[["Home", "/"], [parent.nav, `/${parent.slug}/`], [page.nav]]} />
            <p className="mono-label">
              <b className="font-bold text-ink">{isCase ? "Case study" : "Guide"}</b> · <time dateTime={page.date}>{longDate(page.date)}</time> · {profile.name}
            </p>
            <h1 className="card-title mt-3 text-[clamp(2rem,4.6vw,3.8rem)]">{page.headline}</h1>
            <p className="mt-5 max-w-3xl text-[clamp(1.1rem,1.6vw,1.35rem)] font-medium leading-[1.5] text-ink">{page.lead}</p>
          </div>
        </header>

        {page.facts && (
          <div className="px-[var(--gutter)] pb-10">
            <dl className="paper-card mx-auto grid max-w-[1100px] gap-4 p-6 sm:grid-cols-2 md:p-8 lg:grid-cols-5">
              {page.facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="mono-label">{k}</dt>
                  <dd className="mt-1 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="px-[var(--gutter)] pb-12">
          <div className="mx-auto max-w-3xl space-y-10">
            {page.sections.map((s) => (
              <section key={s.h}>
                <h2 className="card-title text-[clamp(1.4rem,2.4vw,2rem)]">{s.h}</h2>
                {s.p?.slice(0, s.list ? 1 : undefined).map((t) => (
                  <p key={t.slice(0, 30)} className="mt-3 text-[17px] md:text-lg">
                    {t}
                  </p>
                ))}
                {s.list && (
                  <ul className="mt-4 space-y-2">
                    {s.list.map((t) => (
                      <li key={t.slice(0, 30)} className="flex gap-3 text-[17px] md:text-lg">
                        <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.list &&
                  s.p?.slice(1).map((t) => (
                    <p key={t.slice(0, 30)} className="mt-3 text-[17px] md:text-lg">
                      {t}
                    </p>
                  ))}
              </section>
            ))}
          </div>
        </div>

        {page.work?.length > 0 && (
          <section className="px-[var(--gutter)] pb-14" aria-labelledby="work-h">
            <div className="mx-auto max-w-[1100px]">
              <h2 id="work-h" className="card-title mb-6 text-[clamp(1.4rem,2.4vw,2rem)]">
                {isCase ? "The edits" : "Examples"}
              </h2>
              <WorkGrid ids={page.work} />
            </div>
          </section>
        )}

        <section className="px-[var(--gutter)] pb-16" aria-labelledby="cta-h">
          <div className="paper-card mx-auto flex max-w-[1100px] flex-col justify-between gap-6 !border-2 !border-orange-deep p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 id="cta-h" className="card-title text-[clamp(1.4rem,2.4vw,2rem)]">
                Want videos like this?
              </h2>
              <p className="mt-2">
                {plan ? `Try the ${plan.name} plan (${usd(plan.price)}/month) or build your own and see the price straight away.` : "Build your own plan and see the price straight away."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={plan ? `/?builder=1&plan=${plan.id}#plans` : "/#plans"} className="pill pill-orange">
                Build your plan <FiArrowUpRight />
              </a>
              <a href={profile.whatsapp} target="_blank" rel="noreferrer" className="pill pill-outline">
                WhatsApp me
              </a>
            </div>
          </div>
        </section>

        {more.length > 0 && (
          <nav className="px-[var(--gutter)] pb-10" aria-labelledby="more-h">
            <div className="mx-auto max-w-[1100px]">
              <h2 id="more-h" className="card-title mb-6 text-[clamp(1.3rem,2vw,1.7rem)]">
                {isCase ? "More case studies" : "More guides"}
              </h2>
              <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 md:gap-6">
                {more.map((a) => (
                  <ArticleCard key={a.slug} a={a} />
                ))}
              </ul>
            </div>
          </nav>
        )}
      </article>
    </Shell>
  );
}
