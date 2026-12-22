import { useMemo, useRef, useState } from "react";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";
import { archive, designs, sections, shorts, videos, work, WORK_FIRST, workFilters } from "../../data/content";
import { useStaggerIn } from "../../hooks/useStaggerIn";
import { ScrollTrigger } from "../../lib/gsap";
import { useLightbox } from "../../lib/lightbox";
import { track } from "../../lib/track";
import DesignCard from "../ui/DesignCard";
import SectionHeader from "../ui/SectionHeader";
import ShortCard from "../ui/ShortCard";
import Tray from "../ui/Tray";
import VideoCard from "../ui/VideoCard";

// Every piece of work as { kind, item, filters, did }, in page order.
const KINDS = [
  ["video", videos],
  ["video", archive],
  ["short", shorts],
  ["image", designs],
];
const ITEMS = work
  .map((w) => {
    for (const [kind, list] of KINDS) {
      const item = list.find((x) => x.id === w.id);
      if (item) return { kind, item: { ...item, did: w.did }, filters: w.filters };
    }
    return null;
  })
  .filter(Boolean);

// Split a list into runs by shape (16:9 videos, 9:16 shorts, designs), so each
// run sits in its own tray and nothing is left with odd gaps.
function groupByKind(list) {
  const groups = [];
  for (const entry of list) {
    const g = groups.find((x) => x.kind === entry.kind);
    if (g) g.entries.push(entry);
    else groups.push({ kind: entry.kind, entries: [entry] });
  }
  return groups;
}

const LABELS = { video: "Videos · 16:9", short: "Reels & Shorts · 9:16", image: "Design" };

export default function Work() {
  const ref = useRef(null);
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const { open } = useLightbox();
  useStaggerIn(ref, [filter]);

  const matching = useMemo(() => (filter === "All" ? ITEMS : ITEMS.filter((e) => e.filters.includes(filter))), [filter]);
  const visible = expanded ? matching : matching.slice(0, WORK_FIRST);
  const hiddenCount = matching.length - WORK_FIRST;
  const groups = groupByKind(visible);

  function choose(name) {
    setFilter(name);
    setExpanded(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  function play(group, i) {
    const items = group.entries.map((e) => e.item);
    if (group.kind !== "image") track("video_play", { id: items[i].id, title: items[i].title, place: "work" });
    open({ kind: group.kind, items, index: i });
  }

  return (
    <section ref={ref} id="work" className="relative px-[var(--gutter)] py-20 md:py-28" aria-labelledby="work-h">
      {/* Old links (#videos, #shorts, #design) still land here. */}
      <span id="videos" aria-hidden="true" />
      <span id="shorts" aria-hidden="true" />
      <span id="design" aria-hidden="true" />
      <div className="mx-auto max-w-[1600px]">
        <SectionHeader {...sections.work} id="work-h" />

        <div className="swipe-chips mt-10 flex gap-2 md:mt-14 md:flex-wrap" role="group" aria-label="Filter work by type">
          {workFilters.map((name) => {
            const active = filter === name;
            const count = name === "All" ? ITEMS.length : ITEMS.filter((e) => e.filters.includes(name)).length;
            return (
              <button
                key={name}
                type="button"
                onClick={() => choose(name)}
                aria-pressed={active}
                className={`min-h-[44px] shrink-0 rounded-full border px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors md:text-xs ${
                  active ? "border-ink bg-ink text-paper-2" : "border-ink/20 text-ink hover:border-ink"
                }`}
              >
                {name} <span className={active ? "text-paper-2/60" : "text-ink-2"}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-6 md:mt-8 md:gap-8" aria-live="polite">
          {groups.map((group) => (
            <div key={`${filter}-${group.kind}`}>
              <p className="mono-label mb-3">
                <b className="font-bold text-ink">{LABELS[group.kind]}</b>
              </p>
              <Tray
                className={`grid gap-3 sm:gap-4 md:gap-6 ${
                  group.kind === "video" ? "md:grid-cols-2" : group.kind === "short" ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3"
                }`}
              >
                {group.entries.map((entry, i) => {
                  const { item } = entry;
                  if (group.kind === "short") return <ShortCard key={item.id} short={item} number={i + 1} fluid onOpen={() => play(group, i)} />;
                  if (group.kind === "image") return <DesignCard key={item.id} design={item} index={designs.indexOf(item)} onOpen={() => play(group, i)} />;
                  // The hero already shows the featured edit large, so here every video is the same size.
                  return <VideoCard key={item.id} video={item} number={i + 1} onOpen={() => play(group, i)} />;
                })}
              </Tray>
            </div>
          ))}
        </div>

        {hiddenCount > 0 && (
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={() => setExpanded((v) => !v)} className="pill pill-outline" aria-expanded={expanded}>
              {expanded ? "Show less" : "Show more"}
              {!expanded && <span className="mono-label text-current">({hiddenCount})</span>}
              {expanded ? <FiArrowUp /> : <FiArrowDown />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
