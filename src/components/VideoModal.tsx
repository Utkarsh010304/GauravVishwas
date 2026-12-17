import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { smoother } from "./Navbar";
import "./styles/Showreel.css";

export interface VideoModalProps {
  open: boolean;
  onClose: () => void;
  title: string; // dialog aria-label + iframe title
  provider?: "youtube" | "vimeo" | "drive"; // default "youtube"
  videoId?: string; // "" / undefined => coming-soon panel
  aspect?: "16:9" | "9:16"; // default "16:9"
  poster?: string; // optional; else youtube hqdefault thumb when provider youtube & id
  comingSoon?: { title: string; text: string }; // override panel copy
  closeLabel?: string; // default "Close"
  children?: ReactNode; // rendered INSTEAD of the video frame (e.g. before/after slider)
  footer?: ReactNode; // rendered below the frame/children (project meta)
}

const EXIT_MS = 200;
const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), iframe, a[href], [tabindex]:not([tabindex="-1"])';
const DEFAULT_SOON = {
  title: "Coming soon",
  text: "This video is being put together. Check back shortly.",
};

/**
 * Shared lightbox for the showreel and project videos.
 *
 * Lean facade: the iframe is created only while the modal is open, and
 * opening is the user's click gesture, so it mounts with autoplay=1. Nothing
 * from the provider loads at page load, and closing unmounts it (stops audio).
 * Privacy-friendly embeds only (youtube-nocookie, vimeo dnt=1).
 */
type Provider = "youtube" | "vimeo" | "drive";

/** Accepts either a bare id or a pasted share link and returns just the id. */
const normalizeId = (provider: Provider, input: string): string => {
  const v = input.trim();
  if (!/[/?]/.test(v)) return v;
  const patterns: Record<Provider, RegExp[]> = {
    drive: [/\/d\/([\w-]+)/, /[?&]id=([\w-]+)/],
    youtube: [/[?&]v=([\w-]+)/, /youtu\.be\/([\w-]+)/, /(?:shorts|embed)\/([\w-]+)/],
    vimeo: [/vimeo\.com\/(?:video\/)?(\d+)/],
  };
  for (const re of patterns[provider]) {
    const m = v.match(re);
    if (m) return m[1];
  }
  return v;
};

const buildEmbedUrl = (provider: Provider, rawId: string): string => {
  const id = encodeURIComponent(normalizeId(provider, rawId));
  if (provider === "drive") return `https://drive.google.com/file/d/${id}/preview`;
  return provider === "vimeo"
    ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`
    : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
};

const getPoster = (
  poster: string | undefined,
  provider: Provider,
  videoId: string
): string => {
  if (poster) return poster;
  if (provider === "youtube" && videoId)
    return `https://i.ytimg.com/vi/${encodeURIComponent(
      normalizeId(provider, videoId)
    )}/hqdefault.jpg`;
  return "";
};

const VideoModal = ({
  open,
  onClose,
  title,
  provider = "youtube",
  videoId = "",
  aspect = "16:9",
  poster,
  comingSoon = DEFAULT_SOON,
  closeLabel = "Close",
  children,
  footer,
}: VideoModalProps) => {
  const [rendered, setRendered] = useState(open);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hasVideo = videoId !== "";
  const hasCustom = children !== undefined && children !== null && children !== false;

  // Keep mounted through the exit animation, then unmount (kills the iframe).
  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setRendered(false), reduce ? 0 : EXIT_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  // Scroll lock, smoother pause, focus in / restore on close.
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    // Save/restore the overflowY *longhand*: initialFX sets body.style.overflowY
    // = "auto" to unlock scrolling, and restoring the `overflow` shorthand
    // would clear it and leave the page stuck at the stylesheet's hidden.
    const prevOverflowY = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    smoother?.paused(true);
    return () => {
      document.body.style.overflowY = prevOverflowY;
      smoother?.paused(false);
      trigger?.focus?.();
    };
  }, [open]);

  // Move focus into the dialog once it is actually in the DOM. `rendered`
  // flips in its own effect, so on every open after the first the dialog does
  // not exist yet when `open` changes and a focus call there hits a null ref
  // (Escape and the Tab trap then never see the keystrokes). Depending on both
  // covers the first open (mounted already open) and all later ones.
  useEffect(() => {
    if (open && rendered) closeRef.current?.focus();
  }, [open, rendered]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !dialogRef.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  if (!rendered) return null;

  const bg = getPoster(poster, provider, videoId);
  const shell = hasCustom
    ? " showreel-dialog--custom"
    : aspect === "9:16"
      ? " showreel-dialog--vertical"
      : "";

  return createPortal(
    <div
      className={`showreel-backdrop${open ? "" : " is-closing"}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div
        ref={dialogRef}
        className={`showreel-dialog${shell}${footer ? " showreel-dialog--footer" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <button
          ref={closeRef}
          type="button"
          className="showreel-close"
          aria-label={closeLabel}
          onClick={onClose}
        >
          <MdClose aria-hidden="true" />
        </button>
        {hasCustom ? (
          <div className="showreel-body">{children}</div>
        ) : (
          <div
            className="showreel-frame"
            style={bg ? { backgroundImage: `url("${bg}")` } : undefined}
          >
            {hasVideo ? (
              open && (
                <iframe
                  src={buildEmbedUrl(provider, videoId)}
                  title={title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              )
            ) : (
              <div className="showreel-soon">
                <h3>{comingSoon.title}</h3>
                <p>{comingSoon.text}</p>
              </div>
            )}
          </div>
        )}
        {footer ? <div className="showreel-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
};

export default VideoModal;
