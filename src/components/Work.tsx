import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MdCompare } from "react-icons/md";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import ChunkErrorBoundary from "./ChunkErrorBoundary";
import type { WorkMode } from "./WorkModal";
import { site, type Project, type ProjectCategory } from "../data/site";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Use the real YouTube still when the card still has a placeholder .svg thumb.
// maxresdefault is sharpest; WorkImage falls back to `thumb` if it 404s.
const thumbFor = (p: { provider?: string; videoId: string; thumb: string }) =>
  p.provider === "youtube" &&
  /^[\w-]{11}$/.test(p.videoId) &&
  (!p.thumb || p.thumb.endsWith(".svg"))
    ? `https://i.ytimg.com/vi/${p.videoId}/maxresdefault.jpg`
    : p.thumb;


gsap.registerPlugin(useGSAP, ScrollTrigger);

// Code-split: player + comparison slider load on the first open. A factory
// because React caches a rejected lazy() import; after a failed load we build
// a fresh one so the next click can hit the network again.
const makeWorkModal = () => lazy(() => import("./WorkModal"));

type Filter = "All" | ProjectCategory;

interface Selection {
  project: Project;
  mode: WorkMode;
}

const pad = (n: number) => String(n).padStart(2, "0");

const Work = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // modal chunk requested once
  const [WorkModal, setWorkModal] = useState(makeWorkModal);

  // Filter chips come from the data, in order of first appearance.
  const categories = useMemo<Filter[]>(
    () => [
      "All",
      ...Array.from(new Set(site.projects.map((p) => p.category))),
    ],
    []
  );
  const visible = useMemo(
    () =>
      filter === "All"
        ? site.projects
        : site.projects.filter((p) => p.category === filter),
    [filter]
  );

  useGSAP(
    () => {
      // Horizontal distance the cards must travel. It is a function so it is
      // re-measured on every ScrollTrigger refresh (resize, breakpoint
      // changes, fonts/images loading, filter changes) instead of being
      // frozen at mount time.
      const getTranslateX = () => {
        const boxes = document.querySelectorAll<HTMLElement>(".work-box");
        const container = document.querySelector<HTMLElement>(".work-container");
        const flex = document.querySelector<HTMLElement>(".work-flex");
        if (!boxes.length || !container || !flex) return 0;

        const boxWidth = boxes[0].offsetWidth;
        const padding = parseInt(getComputedStyle(boxes[0]).paddingLeft) / 2;
        const containerLeft = container.getBoundingClientRect().left;
        const parentWidth = flex.offsetWidth;

        return Math.max(
          0,
          boxWidth * boxes.length - (containerLeft + parentWidth) + padding
        );
      };

      // No manual cleanup on purpose: useGSAP reverts everything created in
      // this context (timeline, ScrollTrigger *and* the pin-spacer). Killing
      // the trigger by hand without reverting leaves an orphan .pin-spacer
      // behind, which under React StrictMode got wrapped by a second spacer
      // and made the Tech Stack section overlap this one.
      gsap.to(".work-flex", {
        x: () => -getTranslateX(),
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          // At least 1px: a filter that leaves few cards means nothing to
          // scroll sideways, and a zero-length pin is degenerate.
          end: () => `+=${Math.max(1, getTranslateX())}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "work",
        },
      });
    },
    { scope: sectionRef }
  );

  // Changing the filter changes how far the cards travel (and the pin-spacer
  // height that every later section is offset by), so re-measure once the new
  // cards are in the DOM. Skipped on first mount: nothing has changed yet.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [filter]);

  const openProject = useCallback((project: Project, mode: WorkMode) => {
    setSelection({ project, mode });
    setMounted(true);
    setOpen(true);
  }, []);
  const closeProject = useCallback(() => setOpen(false), []);
  const handleLoadError = useCallback(() => {
    setMounted(false);
    setOpen(false);
    setWorkModal(makeWorkModal);
  }, []);

  return (
    <div className="work-section" id="work" ref={sectionRef}>
      <div className="work-container section-container">
        <div className="work-header">
          <h2>
            My <span>Work</span>
          </h2>
          <div
            className="work-filters"
            role="group"
            aria-label="Filter projects by category"
          >
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`work-filter${filter === c ? " is-active" : ""}`}
                aria-pressed={filter === c}
                data-cursor="disable"
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="work-flex">
          {visible.map((project, index) => (
            <article
              className="work-box"
              key={project.id}
              aria-label={project.title}
            >
              <div className="work-info">
                <div className="work-title">
                  <h3>{pad(index + 1)}</h3>
                  <div>
                    <h4>{project.title}</h4>
                    <p>
                      {project.category} · {project.year}
                    </p>
                  </div>
                </div>
                <h4>{project.role}</h4>
                <p>{project.tools.join(", ")}</p>
                <p className="work-result">{project.result}</p>
              </div>
              <div className="work-media">
                <WorkImage
                  image={thumbFor(project)}
                  fallbackImage={project.thumb}
                  aspect={project.aspect}
                  preview={project.preview}
                  label={`Play ${project.title}`}
                  onOpen={() => openProject(project, "video")}
                />
                {project.compare && (
                  <button
                    type="button"
                    className="work-compare"
                    data-cursor="disable"
                    aria-haspopup="dialog"
                    aria-label={`Before / After: ${project.title}`}
                    onClick={() => openProject(project, "compare")}
                  >
                    <MdCompare aria-hidden="true" />
                    <span>Before / After</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
      {mounted && selection && (
        <ChunkErrorBoundary onError={handleLoadError}>
          <Suspense fallback={null}>
            <WorkModal
              project={selection.project}
              mode={selection.mode}
              open={open}
              onClose={closeProject}
            />
          </Suspense>
        </ChunkErrorBoundary>
      )}
    </div>
  );
};

export default Work;
