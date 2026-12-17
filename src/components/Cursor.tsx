import { useEffect, useRef } from "react";
import "./styles/Cursor.css";
import gsap from "gsap";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    let hover = false;
    let raf = 0;
    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };

    // quickTo reuses one tween per axis; the old code created a new gsap.to
    // tween on every animation frame.
    const moveX = gsap.quickTo(cursor, "x", { duration: 0.1 });
    const moveY = gsap.quickTo(cursor, "y", { duration: 0.1 });

    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
    };

    const loop = () => {
      if (!hover) {
        const delay = 6;
        cursorPos.x += (mousePos.x - cursorPos.x) / delay;
        cursorPos.y += (mousePos.y - cursorPos.y) / delay;
        moveX(cursorPos.x);
        moveY(cursorPos.y);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Delegated on document so [data-cursor] elements that mount later (the
    // showreel modal, lazy sections) work too, and there is a single pair of
    // listeners to remove instead of two per element.
    const onOver = (e: MouseEvent) => {
      const element = (e.target as Element).closest<HTMLElement>(
        "[data-cursor]"
      );
      if (!element) return;
      if (element.dataset.cursor === "icons") {
        const rect = element.getBoundingClientRect();
        cursor.classList.add("cursor-icons");
        moveX(rect.left);
        moveY(rect.top);
        cursor.style.setProperty("--cursorH", `${rect.height}px`);
        hover = true;
      }
      if (element.dataset.cursor === "disable") {
        cursor.classList.add("cursor-disable");
      }
    };
    const onOut = (e: MouseEvent) => {
      const element = (e.target as Element).closest<HTMLElement>(
        "[data-cursor]"
      );
      if (!element) return;
      // Moving between children of the same element is not a leave.
      if (
        e.relatedTarget instanceof Node &&
        element.contains(e.relatedTarget)
      ) {
        return;
      }
      cursor.classList.remove("cursor-disable", "cursor-icons");
      hover = false;
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
