import {
  FaBehance,
  FaInstagram,
  FaLinkedinIn,
  FaVimeoV,
  FaYoutube,
} from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect, useRef } from "react";
import HoverLinks from "./HoverLinks";
import { site } from "../data/site";

const links = [
  { label: "YouTube", href: site.social.youtube, Icon: FaYoutube },
  { label: "Vimeo", href: site.social.vimeo, Icon: FaVimeoV },
  { label: "Instagram", href: site.social.instagram, Icon: FaInstagram },
  { label: "Behance", href: site.social.behance, Icon: FaBehance },
  { label: "LinkedIn", href: site.social.linkedin, Icon: FaLinkedinIn },
];

interface Magnet {
  link: HTMLElement;
  rect: DOMRect;
  mouseX: number;
  mouseY: number;
  currentX: number;
  currentY: number;
}

const SocialIcons = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const magnets: Magnet[] = [];
    const measure = () => {
      magnets.length = 0;
      container.querySelectorAll("span").forEach((elem) => {
        const link = elem.querySelector("a");
        if (!link) return;
        const rect = elem.getBoundingClientRect();
        magnets.push({
          link,
          rect,
          mouseX: rect.width / 2,
          mouseY: rect.height / 2,
          currentX: 0,
          currentY: 0,
        });
      });
    };
    measure();

    let raf = 0;
    const tick = () => {
      for (const m of magnets) {
        m.currentX += (m.mouseX - m.currentX) * 0.1;
        m.currentY += (m.mouseY - m.currentY) * 0.1;
        m.link.style.setProperty("--siLeft", `${m.currentX}px`);
        m.link.style.setProperty("--siTop", `${m.currentY}px`);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      for (const m of magnets) {
        const x = e.clientX - m.rect.left;
        const y = e.clientY - m.rect.top;
        if (x < 40 && x > 10 && y < 40 && y > 5) {
          m.mouseX = x;
          m.mouseY = y;
        } else {
          m.mouseX = m.rect.width / 2;
          m.mouseY = m.rect.height / 2;
        }
      }
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="icons-section">
      <div
        className="social-icons"
        data-cursor="icons"
        id="social"
        ref={containerRef}
      >
        {links.map(({ label, href, Icon }) => (
          <span key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
            >
              <Icon aria-hidden="true" />
            </a>
          </span>
        ))}
      </div>
      {site.resumeUrl && (
        <a
          className="resume-button"
          href={site.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <HoverLinks text="RESUME" />
          <span>
            <TbNotes />
          </span>
        </a>
      )}
    </div>
  );
};

export default SocialIcons;
