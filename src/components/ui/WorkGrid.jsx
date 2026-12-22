import { archive, designs, shorts, videos, work } from "../../data/content";
import { useLightbox } from "../../lib/lightbox";
import DesignCard from "./DesignCard";
import ShortCard from "./ShortCard";
import Tray from "./Tray";
import VideoCard from "./VideoCard";

const did = (id) => work.find((w) => w.id === id)?.did;
const pick = (ids, list) => ids.map((id) => list.find((x) => x.id === id)).filter(Boolean).map((x) => ({ ...x, did: did(x.id) }));

// Examples on landing pages, case studies and posts: 16:9 videos, 9:16 shorts
// and designs, each in its own tray, in the order the ids are given.
export default function WorkGrid({ ids }) {
  const { open } = useLightbox();
  const long = pick(ids, [...videos, ...archive]);
  const vertical = pick(ids, shorts);
  const images = pick(ids, designs);
  return (
    <div className="space-y-6">
      {long.length > 0 && (
        <Tray className="grid gap-3 sm:gap-4 md:grid-cols-2 md:gap-6">
          {long.map((video, i) => (
            <VideoCard key={video.id} video={video} number={i + 1} onOpen={() => open({ kind: "video", items: long, index: i })} />
          ))}
        </Tray>
      )}
      {vertical.length > 0 && (
        <Tray className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-6">
          {vertical.map((short, i) => (
            <ShortCard key={short.id} short={short} number={i + 1} onOpen={() => open({ kind: "short", items: vertical, index: i })} />
          ))}
        </Tray>
      )}
      {images.length > 0 && (
        <Tray className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
          {images.map((design, i) => (
            <DesignCard key={design.id} design={design} index={i} tilt={false} onOpen={() => open({ kind: "image", items: images, index: i })} />
          ))}
        </Tray>
      )}
    </div>
  );
}
