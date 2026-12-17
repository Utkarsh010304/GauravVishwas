import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "../data/site";
import "./styles/Workflow.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The infographic is drawn in a fixed 1000 x 1560 coordinate space. The stage
// keeps that aspect ratio and every position below is a percentage of it, so
// the whole thing scales as one picture. Below 1180px it falls back to a
// vertical timeline (see Workflow.css), so none of this layout applies there.
const VB_H = 1560;
const PATH =
  "M140 40 V300 Q140 380 220 380 H780 Q860 380 860 460 V720 Q860 800 780 800 H220 Q140 800 140 880 V1140 Q140 1220 220 1220 H780 Q860 1220 860 1300 V1520";

type Side = "right" | "left" | "above";
interface Slot {
  /** Pin centre; it must sit on PATH. */
  x: number;
  y: number;
  /** Which side of the pin the title block goes. */
  side: Side;
  /** Handwritten note offset from the pin, and its alignment. */
  dx: number;
  dy: number;
  align: "left" | "right";
}

// One slot per step; extra steps in site.workflow are ignored.
const SLOTS: Slot[] = [
  { x: 140, y: 140, side: "right", dx: 460, dy: -10, align: "left" },
  { x: 500, y: 380, side: "above", dx: -320, dy: 60, align: "right" },
  { x: 860, y: 560, side: "left", dx: -300, dy: -110, align: "right" },
  { x: 500, y: 800, side: "above", dx: 60, dy: 60, align: "left" },
  { x: 140, y: 1000, side: "right", dx: 50, dy: -100, align: "left" },
  { x: 500, y: 1220, side: "above", dx: -320, dy: 60, align: "right" },
  { x: 860, y: 1420, side: "left", dx: -300, dy: -110, align: "right" },
];

/** Length along `path` of the point closest to (x, y). */
const lengthAt = (path: SVGPathElement, total: number, x: number, y: number) => {
  let best = 0;
  let bestD = Infinity;
  for (let l = 0; l <= total; l += 2) {
    const p = path.getPointAtLength(l);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = l;
    }
  }
  return best;
};

const Workflow = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const steps = site.workflow.slice(0, SLOTS.length);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage || steps.length === 0) return;
      const items = gsap.utils.toArray<HTMLElement>(".wf-step", stage);
      const path = stage.querySelector<SVGPathElement>(".wf-progress");
      const dot = stage.querySelector<HTMLElement>(".wf-dot");
      if (!path || !dot) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          wide: "(min-width: 1180px)",
          calm: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide, calm } = ctx.conditions as {
            wide: boolean;
            calm: boolean;
          };

          // Reduced motion: show the finished picture, nothing moves.
          if (calm) {
            items.forEach((el) => el.classList.add("is-in"));
            return () => items.forEach((el) => el.classList.remove("is-in"));
          }

          // Timeline layout: reveal each step as it scrolls into view.
          if (!wide) {
            items.forEach((el) =>
              ScrollTrigger.create({
                trigger: el,
                start: "top 88%",
                once: true,
                onEnter: () => el.classList.add("is-in"),
              })
            );
            return () => items.forEach((el) => el.classList.remove("is-in"));
          }

          // Infographic: the path draws with scroll and each pin pops in as
          // the line reaches it. Fully reversible when scrolling back up.
          const total = path.getTotalLength();
          const stops = steps.map((_, i) =>
            lengthAt(path, total, SLOTS[i].x, SLOTS[i].y)
          );
          gsap.set(path, { strokeDasharray: total, strokeDashoffset: total });

          const draw = (p: number) => {
            const len = total * p;
            path.style.strokeDashoffset = String(total - len);
            const pt = path.getPointAtLength(len);
            dot.style.left = `${(pt.x / 1000) * 100}%`;
            dot.style.top = `${(pt.y / VB_H) * 100}%`;
            dot.style.opacity = p > 0.003 && p < 0.997 ? "1" : "0";
            items.forEach((el, i) =>
              el.classList.toggle("is-in", len >= stops[i] - total * 0.012)
            );
          };

          ScrollTrigger.create({
            trigger: stage,
            start: "top 62%",
            end: "bottom 78%",
            onUpdate: (self) => draw(self.progress),
            onRefresh: (self) => draw(self.progress),
          });

          return () => {
            gsap.set(path, { clearProps: "strokeDasharray,strokeDashoffset" });
            dot.style.opacity = "0";
            items.forEach((el) => el.classList.remove("is-in"));
          };
        }
      );

      return () => mm.revert();
    },
    { scope: stageRef, dependencies: [steps.length] }
  );

  if (steps.length === 0) return null;

  return (
    <div className="wf">
      <h3 className="wf-title">
        Editing <span>Workflow</span>
      </h3>
      <p className="wf-sub">From raw footage to a video made to stop the scroll.</p>
      <div className="wf-stage" ref={stageRef}>
        <svg
          className="wf-svg"
          viewBox={`0 0 1000 ${VB_H}`}
          aria-hidden="true"
          focusable="false"
        >
          <path className="wf-track" d={PATH} />
          <path className="wf-progress" d={PATH} />
        </svg>
        <span className="wf-dot" aria-hidden="true" />
        <ol className="wf-steps">
          {steps.map((step, i) => {
            const s = SLOTS[i];
            return (
              <li
                className="wf-step"
                key={step.title}
                data-side={s.side}
                style={
                  {
                    "--x": s.x,
                    "--y": s.y,
                    "--dx": s.dx,
                    "--dy": s.dy,
                  } as React.CSSProperties
                }
              >
                <span className="wf-badge" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="wf-label">
                  <h4>{step.title}</h4>
                  <p>{step.text}</p>
                  <span className="wf-tool">{step.tool}</span>
                </div>
                <p className="wf-note" data-align={s.align}>
                  <span>{step.note}</span>
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

export default Workflow;
