import { useEffect, useRef } from "react";
import { site } from "../data/site";
import "./styles/Process.css";

const Process = () => {
  const ref = useRef<HTMLOListElement>(null);
  const steps = site.process;

  // Reveal each step as it scrolls into view. Plain CSS class toggling keeps this
  // independent of the GSAP pin/refresh logic used by the Work section.
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.children);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  if (steps.length === 0) return null;

  return (
    <section className="process-section section-container" id="process">
      <div className="process-container">
        <h2>
          How I <span>work</span>
        </h2>
        <ol className="process-list" ref={ref}>
          {steps.map((step, i) => (
            <li
              className="process-step"
              key={step.title}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <span className="process-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className="process-timing">{step.timing}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Process;
