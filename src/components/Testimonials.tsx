import { useCallback, useEffect, useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight, MdFormatQuote } from "react-icons/md";
import { site } from "../data/site";
import "./styles/Testimonials.css";

const Testimonials = () => {
  const items = site.testimonials;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const slideAt = useCallback((i: number) => {
    const track = trackRef.current;
    return track ? (track.children[i] as HTMLElement | undefined) : undefined;
  }, []);

  // Derive the active slide from the scroll position, so swipe, wheel, keyboard
  // and the buttons all stay in sync.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      Array.from(track.children).forEach((c, i) => {
        const el = c as HTMLElement;
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = (i: number) => {
    const el = slideAt(i);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  if (items.length === 0) return null;

  return (
    <section
      className="testimonials-section section-container"
      id="testimonials"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
    >
      <div className="testimonials-container">
        <h2>
          Kind <span>words</span>
        </h2>
        <div
          className="testimonials-track"
          ref={trackRef}
          tabIndex={0}
          aria-label="Testimonials, scroll horizontally"
        >
          {items.map((t, i) => (
            <figure
              className={`testimonial-card${i === active ? " is-active" : ""}`}
              key={`${t.name}-${i}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
            >
              <MdFormatQuote className="testimonial-mark" aria-hidden="true" />
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <strong>{t.name}</strong>
                <span>
                  {t.role}
                  {t.company ? `, ${t.company}` : ""}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {items.length > 1 && (
          <div className="testimonials-controls">
            <button
              type="button"
              className="testimonials-arrow"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous testimonial"
              data-cursor="disable"
            >
              <MdChevronLeft />
            </button>
            <div className="testimonials-dots">
              {items.map((t, i) => (
                <button
                  type="button"
                  key={`${t.name}-dot-${i}`}
                  className={`testimonials-dot${i === active ? " is-active" : ""}`}
                  onClick={() => goTo(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                  data-cursor="disable"
                />
              ))}
            </div>
            <button
              type="button"
              className="testimonials-arrow"
              onClick={() => goTo(active + 1)}
              disabled={active === items.length - 1}
              aria-label="Next testimonial"
              data-cursor="disable"
            >
              <MdChevronRight />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
