import { FiPlay } from "react-icons/fi";
import ScrubThumb from "./ScrubThumb";

const pad = (n) => String(n).padStart(2, "0");
const runtime = (s) => `${Math.floor(s / 60)}:${pad(s % 60)}`;

// 16:9 episode card. `variant`: "default" | "featured" | "compact" (hero tray, with Watch pill).
export default function VideoCard({ video, number, onOpen, variant = "default", eager = false }) {
  const featured = variant === "featured";
  const compact = variant === "compact";

  return (
    <button
      type="button"
      onClick={onOpen}
      data-cursor="play"
      data-card
      className={`paper-card is-interactive group w-full text-left ${compact ? "p-2.5 md:p-3" : "p-3 md:p-4"}`}
      aria-label={`Play ${video.title}`}
    >
      <span className={`thumb-zoom relative block aspect-video overflow-hidden bg-tray ${compact ? "rounded-[12px]" : "rounded-[14px]"}`}>
        <ScrubThumb id={video.id} eager={eager} />
        {video.seconds && (
          <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white" aria-label={`Length ${runtime(video.seconds)}`}>
            {runtime(video.seconds)}
          </span>
        )}
        <span className="play-badge">
          <span>
            <FiPlay className="ml-0.5 h-6 w-6 fill-current" />
          </span>
        </span>
      </span>

      <span className={`flex items-center justify-between gap-3 ${compact ? "mt-2.5" : "mt-4"}`}>
        {video.label ? (
          <span className="chip is-orange">{video.label}</span>
        ) : (
          <span className="mono-label">
            Episode # <b className="font-bold text-ink">{pad(number)}</b>
          </span>
        )}
        {compact ? (
          <span className="pill pill-orange pill-sm min-h-[26px] text-[11px]">
            <FiPlay className="h-3 w-3 fill-current" /> Watch
          </span>
        ) : (
          <span className="mono-label">{video.year ?? "Archive"}</span>
        )}
      </span>

      <span
        className={`card-title block ${
          featured ? "mt-2 text-2xl md:text-4xl" : compact ? "mt-1.5 truncate text-[15px] md:text-base" : "mt-2 text-xl md:text-2xl"
        }`}
      >
        {video.title}
      </span>

      {!compact && video.did && <span className="mt-1.5 block text-[15px] leading-snug text-ink-2">{video.did}</span>}
      {!compact && (
        <span className="mt-3 flex items-center gap-2">
          <span className="chip">{video.category}</span>
        </span>
      )}
    </button>
  );
}
