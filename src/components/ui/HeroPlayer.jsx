import { useState } from "react";
import { FiPlay, FiVolume2 } from "react-icons/fi";
import { track } from "../../lib/track";
import { embed } from "../../lib/youtube";

// First-screen player. Shows a still frame (or a short muted loop when
// `clip` is set) and only loads YouTube — from youtube-nocookie.com, with
// sound — after a click.
export default function HeroPlayer({ id, title, poster, poster640, clip, onPlay }) {
  const [playing, setPlaying] = useState(false);

  function play() {
    setPlaying(true);
    track("video_play", { id, title, page: location.pathname, place: "hero" });
    onPlay?.();
  }

  if (playing) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-[14px] bg-black">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={embed(id)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={play}
      data-cursor="play"
      className="group relative block aspect-video w-full overflow-hidden rounded-[14px] bg-ink text-left"
      aria-label={`Play ${title} with sound`}
    >
      {clip ? (
        <video className="h-full w-full object-cover" src={clip} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      ) : (
        <img
          src={poster640}
          srcSet={`${poster640} 640w, ${poster} 1280w`}
          sizes="(min-width: 1024px) 46vw, 92vw"
          alt=""
          width="1280"
          height="720"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
        />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-orange text-ink shadow-xl transition-transform duration-500 group-hover:scale-110 md:h-20 md:w-20">
          <FiPlay className="ml-1 h-7 w-7 fill-current md:h-8 md:w-8" />
        </span>
      </span>
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
        <FiVolume2 className="h-3.5 w-3.5" aria-hidden="true" /> Play with sound
      </span>
    </button>
  );
}
