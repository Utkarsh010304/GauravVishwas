import { useCallback, useEffect, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./styles/BeforeAfter.css";

export interface BeforeAfterProps {
  before: string; // image URL (e.g. raw/ungraded)
  after: string; // image URL (final)
  beforeLabel?: string; // default "Before"
  afterLabel?: string; // default "After"
  alt?: string; // describes the pair, used for both images' alt/aria
  initial?: number; // start position 0-100, default 50
  aspectRatio?: string; // CSS aspect-ratio value e.g. "16 / 9" (default "16 / 9")
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

const BeforeAfter = ({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  alt = "Before and after comparison",
  initial = 50,
  aspectRatio = "16 / 9",
}: BeforeAfterProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<number>(clamp(initial));
  const draggingRef = useRef(false);
  const rafRef = useRef(0);

  const apply = useCallback((value: number) => {
    const v = clamp(value);
    posRef.current = v;
    rootRef.current?.style.setProperty("--ba-pos", String(v));
    if (!rafRef.current) {
      // throttle ARIA sync to one write per frame
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const h = handleRef.current;
        if (!h) return;
        const r = Math.round(posRef.current);
        h.setAttribute("aria-valuenow", String(r));
        h.setAttribute("aria-valuetext", `${r}% ${afterLabel}`);
      });
    }
  }, [afterLabel]);

  useEffect(() => {
    apply(initial);
  }, [initial, apply]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const fromClientX = (clientX: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    apply(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    rootRef.current?.classList.add("ba-dragging");
    fromClientX(e.clientX);
    // keep keyboard focus on the slider for continued keyboard use
    handleRef.current?.focus({ preventScroll: true });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) fromClientX(e.clientX);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    rootRef.current?.classList.remove("ba-dragging");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowDown":
        next = posRef.current - step;
        break;
      case "ArrowRight":
      case "ArrowUp":
        next = posRef.current + step;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
    }
    if (next === null) return;
    e.preventDefault();
    apply(next);
  };

  const start = Math.round(clamp(initial));

  return (
    <div
      ref={rootRef}
      className="ba"
      style={{ aspectRatio, ["--ba-pos" as string]: start }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      <img
        className="ba-img"
        src={before}
        alt={`${alt} (${beforeLabel})`}
        draggable={false}
        decoding="async"
      />
      <img
        className="ba-img ba-img-after"
        src={after}
        alt={`${alt} (${afterLabel})`}
        draggable={false}
        decoding="async"
      />
      <span className="ba-chip ba-chip-before" aria-hidden="true">
        {beforeLabel}
      </span>
      <span className="ba-chip ba-chip-after" aria-hidden="true">
        {afterLabel}
      </span>
      <div className="ba-divider" aria-hidden="true" />
      <div
        ref={handleRef}
        className="ba-handle"
        role="slider"
        tabIndex={0}
        aria-label="Comparison position"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={start}
        aria-valuetext={`${start}% ${afterLabel}`}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path d="M9.5 7 4.5 12l5 5M14.5 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export default BeforeAfter;
