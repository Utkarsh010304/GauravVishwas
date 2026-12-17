import { useEffect, useRef } from "react";
import { site } from "../data/site";
import "./styles/TechStack.css";

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Light 3D tilt + brand-coloured glow that follows a real mouse.
const tilt = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse" || reduceMotion()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - py) * 8).toFixed(2)}deg`);
  el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
};
const untilt = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  ["--rx", "--ry", "--mx", "--my"].forEach((v) => el.style.removeProperty(v));
};

const TechStack = () => {
  const listRef = useRef<HTMLUListElement>(null);
  const tools = site.tools;

  // Reveal the cards one after another as the grid scrolls into view.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children);
    if (reduceMotion() || !("IntersectionObserver" in window)) {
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
      { threshold: 0.2 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [tools.length]);

  if (tools.length === 0) return null;

  return (
    <section className="techstack" id="toolkit" aria-labelledby="toolkit-title">
      <h2 id="toolkit-title">
        My <span>Toolkit</span>
      </h2>
      <p className="tech-sub">
        The software I edit, animate and design with every day.
      </p>
      <ul className="tech-grid" ref={listRef}>
        {tools.map((tool, i) => (
          <li
            className="tech-card"
            key={tool.name}
            style={
              {
                "--brand": tool.accent,
                "--tile": tool.color,
                "--d": `${i * 90}ms`,
              } as React.CSSProperties
            }
            onPointerMove={tilt}
            onPointerLeave={untilt}
          >
            <span className="tech-icon" aria-hidden="true">
              {tool.short}
            </span>
            <h3>{tool.name}</h3>
            <span className="tech-cat">{tool.category}</span>
            <p>{tool.use}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TechStack;
