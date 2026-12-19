import { lazy, PropsWithChildren, Suspense, useCallback, useState } from "react";
import { MdPlayArrow } from "react-icons/md";
import { site } from "../data/site";
import ChunkErrorBoundary from "./ChunkErrorBoundary";
import "./styles/Landing.css";

// Code-split: the player (and any provider code) is only fetched on first open.
// A factory, because React caches a rejected lazy() import: after a failed
// load we build a fresh one so the next click can hit the network again.
const makeShowreel = () => lazy(() => import("./Showreel"));

let preconnected = false;
/** Inject provider preconnect hints once, on first hover/focus of the trigger. */
const preconnect = () => {
  if (preconnected || !site.showreel.id) return;
  preconnected = true;
  const hostsByProvider = {
    vimeo: ["https://player.vimeo.com", "https://i.vimeocdn.com"],
    drive: ["https://drive.google.com"],
    youtube: ["https://www.youtube-nocookie.com", "https://i.ytimg.com"],
  };
  const hosts = hostsByProvider[site.showreel.provider];
  hosts.forEach((href) => {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "";
    document.head.appendChild(link);
  });
};

const Landing = ({ children }: PropsWithChildren) => {
  const [mounted, setMounted] = useState(false); // modal chunk requested once
  const [open, setOpen] = useState(false);
  const [Showreel, setShowreel] = useState(makeShowreel);
  const handleOpen = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);
  const handleClose = useCallback(() => setOpen(false), []);
  const handleLoadError = useCallback(() => {
    setMounted(false);
    setOpen(false);
    setShowreel(makeShowreel);
  }, []);

  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <p className="landing-hello" role="group">Hello! I'm</p>
            <h1>
              {site.firstName}
              <br />
              <span>{site.lastName}</span>
            </h1>
          </div>
          <div className="landing-info">
            <h3 aria-level={2}>A Creative</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1" role="group">{site.roles[0]}</div>
              <div className="landing-h2-2" role="group">{site.roles[1]}</div>
            </h2>
            <h2>
              <div className="landing-h2-info" role="group">{site.rolesAlt[0]}</div>
              <div className="landing-h2-info-1" role="group">{site.rolesAlt[1]}</div>
            </h2>
            <button
              type="button"
              className="showreel-trigger"
              aria-label={`Watch showreel: ${site.showreel.title}`}
              aria-haspopup="dialog"
              data-cursor="disable"
              onClick={handleOpen}
              onPointerEnter={preconnect}
              onFocus={preconnect}
            >
              <MdPlayArrow aria-hidden="true" />
              <span>Watch showreel</span>
            </button>
          </div>
        </div>
        {children}
      </div>
      {mounted && (
        <ChunkErrorBoundary onError={handleLoadError}>
          <Suspense fallback={null}>
            <Showreel open={open} onClose={handleClose} />
          </Suspense>
        </ChunkErrorBoundary>
      )}
    </>
  );
};

export default Landing;
