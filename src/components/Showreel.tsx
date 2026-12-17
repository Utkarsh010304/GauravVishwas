import { site } from "../data/site";
import VideoModal from "./VideoModal";

interface ShowreelProps {
  open: boolean;
  onClose: () => void;
}

const SOON = {
  title: "Showreel coming soon",
  text: "A fresh cut is being put together. Check back shortly.",
};

/** Thin wrapper: the shared VideoModal fed from `site.showreel`. */
const Showreel = ({ open, onClose }: ShowreelProps) => (
  <VideoModal
    open={open}
    onClose={onClose}
    title={site.showreel.title}
    provider={site.showreel.provider}
    videoId={site.showreel.id}
    poster={site.showreel.poster}
    comingSoon={SOON}
    closeLabel="Close showreel"
  />
);

export default Showreel;
