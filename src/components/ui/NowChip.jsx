// "Taking new clients" pill next to the wordmark — links to the plans.
export default function NowChip({ base = "" }) {
  return (
    <a
      href={`${base}#plans`}
      className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink/15 bg-paper-2 px-2.5 py-2 font-mono text-[9.5px] sm:px-3 sm:text-[10.5px] font-semibold uppercase leading-none tracking-[0.06em] sm:tracking-[0.12em] text-ink transition-colors hover:border-orange-deep"
    >
      <span className="live-dot !h-2 !w-2 !border-0 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">Taking new clients</span>
    </a>
  );
}
