import { useState } from "react";
import { MdPlayArrow } from "react-icons/md";
import type { ProjectAspect } from "../data/site";

interface Props {
  image: string;
  /** Accessible name of the whole button, e.g. "Play Channel Launch Film". */
  label: string;
  aspect: ProjectAspect;
  onOpen: () => void;
  /** Optional muted loop (public/ path) previewed on desktop hover. */
  preview?: string;
}

const WorkImage = ({ image, label, aspect, onOpen, preview }: Props) => {
  const [previewing, setPreviewing] = useState(false);
  const vertical = aspect === "9:16";

  // Only a real mouse hovers, and only when a preview exists and the user has
  // not asked for reduced motion. The <video> is mounted on hover and removed
  // on leave, so nothing downloads for visitors who never hover a card. (The
  // old version fetch()ed `src/assets/...` into a blob, which 404s in a
  // production build.)
  const startPreview = (e: React.PointerEvent) => {
    if (
      !preview ||
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setPreviewing(true);
  };
  const stopPreview = () => setPreviewing(false);

  return (
    <div className={`work-image${vertical ? " work-image--vertical" : ""}`}>
      <button
        type="button"
        className="work-image-in"
        aria-label={label}
        aria-haspopup="dialog"
        data-cursor="disable"
        onClick={onOpen}
        onPointerEnter={startPreview}
        onPointerLeave={stopPreview}
        onBlur={stopPreview}
      >
        <img
          src={image}
          alt=""
          width={vertical ? 720 : 1280}
          height={vertical ? 1280 : 720}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        {previewing && preview && (
          <video
            src={preview}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
        )}
        <span className="work-link" aria-hidden="true">
          <MdPlayArrow />
        </span>
      </button>
    </div>
  );
};

export default WorkImage;
