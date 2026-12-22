import { reviews } from "../../data/content";
import MetaRow from "../ui/MetaRow";
import Tray from "../ui/Tray";

// Hidden until there are real reviews in content.js (`reviews`).
export default function Reviews() {
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="relative px-[var(--gutter)] py-16 md:py-24" aria-labelledby="reviews-h">
      <div className="mx-auto max-w-[1600px]">
        <MetaRow left="Client reviews" right={`${reviews.length} review${reviews.length === 1 ? "" : "s"}`} />
        <h2 id="reviews-h" className="card-title mt-8 text-[clamp(2rem,4.6vw,3.8rem)] md:mt-10">
          What clients say
        </h2>
        <Tray className="mt-8 md:mt-10">
          <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {reviews.map((r) => (
              <li key={r.name} className="paper-card flex flex-col justify-between p-6">
                <blockquote className="text-lg leading-relaxed text-ink">“{r.quote}”</blockquote>
                <p className="mt-5">
                  <b className="font-bold text-ink">{r.link ? <a href={r.link} target="_blank" rel="noreferrer" className="underline decoration-orange decoration-2 underline-offset-4">{r.name}</a> : r.name}</b>
                  <span className="block text-[15px] text-ink-2">{r.role}</span>
                </p>
              </li>
            ))}
          </ul>
        </Tray>
      </div>
    </section>
  );
}
