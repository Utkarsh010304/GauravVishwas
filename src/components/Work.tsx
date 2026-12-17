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
import Workflow from "./Workflow";
import ChunkErrorBoundary from "./ChunkErrorBoundary";
import type { WorkMode } from "./WorkModal";
import { site, type Project, type ProjectCategory } from "../data/site";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Use the real YouTube still when the card still has a placeholder .svg thumb.
// maxresdefault is sharpest; WorkImage falls back to `thumb` if it 404s.
const thumbFor = (p: { provider?: string; videoId: string; thumb: string }) =>
  p.provider === "youtube" &&
  /^[\w-]{11}$/.test(p.videoId) &&
  (!p.thumb || p.thumb.endsWith(".svg"))
    ? `https://i.ytimg.com/vi/${p.videoId}/maxresdefault.jpg`
    : p.thumb;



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

  // Changing the filter changes how far the cards travel (and the pin-spacer
  // height that every later section is offset by), so re-measure once the new
  // cards are in the DOM. Skipped on first mount: nothing has changed yet.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Page height changed (a different number of cards), so re-measure.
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

  // Light 3D tilt + glow that follows a real mouse. Touch and reduced-motion
  // users get a static card.
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 8).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 6).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    ["--rx", "--ry", "--mx", "--my"].forEach((v) => el.style.removeProperty(v));
  };

  return (
    <div className="work-section" id="work">
      <div className="work-head section-container">
        <h2>
          My <span>Work</span>
        </h2>
      </div>
      <Workflow />
      <div className="work-projects section-container">
        <div className="work-header">
          <h3>
            Selected <span>projects</span>
          </h3>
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
        <div className="work-grid">
          {visible.map((project, index) => (
            <article
              className="work-card"
              key={`${filter}-${project.id}`}
              aria-label={project.title}
              style={{ animationDelay: `${index * 70}ms` }}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <WorkImage
                image={thumbFor(project)}
                fallbackImage={project.thumb}
                aspect={project.aspect}
                preview={project.preview}
                label={`Play ${project.title}`}
                onOpen={() => openProject(project, "video")}
              />
              <div className="work-card-body">
                <div className="work-card-top">
                  <span className="work-card-num">{pad(index + 1)}</span>
                  <span className="work-card-cat">
                    {project.category} · {project.year}
                  </span>
                </div>
                <h4>{project.title}</h4>
                <p className="work-card-role">{project.role}</p>
                <p className="work-card-tools">{project.tools.join(" · ")}</p>
                <p className="work-result">{project.result}</p>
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
