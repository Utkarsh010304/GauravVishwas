import { useEffect, useRef, useState } from "react";
import { MdPlayArrow } from "react-icons/md";
import type { ProjectAspect } from "../data/site";

interface Props {
  image: string;
  /** Shown if `image` fails to load (e.g. YouTube has no maxres still). */
  fallbackImage?: string;
  /** Accessible name of the whole button, e.g. "Play Channel Launch Film". */
  label: string;
  aspect: ProjectAspect;
  onOpen: () => void;
  /** Optional muted loop (public/ path) previewed on desktop hover. */
  preview?: string;
}

const WorkImage = ({ image, fallbackImage, label, aspect, onOpen, preview }: Props) => {
  const [previewing, setPreviewing] = useState(false);
  // Native loading="lazy" does not help inside the smooth-scroll container
  // (everything counts as "near the viewport"), so every thumbnail used to
  // download at page load. Only request the image once the card is close.
  const holderRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = holderRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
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
    <div
      className={`work-image${vertical ? " work-image--vertical" : ""}`}
      ref={holderRef}
    >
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
        {vertical && (
          <img
            className="work-image-bg"
            src={near ? image : undefined}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
          />
        )}
        <img
          className="work-image-fg"
          src={near ? image : undefined}
          alt=""
          width={vertical ? 720 : 1280}
          height={vertical ? 1280 : 720}
          decoding="async"
          draggable={false}
          onLoad={(e) => {
            // A missing maxres still comes back as a tiny (120px) placeholder,
            // not an error, so step down to the standard still.
            const img = e.currentTarget;
            if (img.naturalWidth <= 120 && img.src.includes("/maxresdefault"))
              img.src = img.src.replace("/maxresdefault", "/hqdefault");
          }}
          onError={(e) => {
            if (fallbackImage && !e.currentTarget.src.endsWith(fallbackImage))
              e.currentTarget.src = fallbackImage;
          }}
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
