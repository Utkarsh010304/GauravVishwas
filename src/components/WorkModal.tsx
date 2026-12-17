import type { Project } from "../data/site";
import BeforeAfter from "./BeforeAfter";
import VideoModal from "./VideoModal";

export type WorkMode = "video" | "compare";

interface Props {
  project: Project;
  mode: WorkMode;
  open: boolean;
  onClose: () => void;
}

const Meta = ({ project }: { project: Project }) => (
  <div className="work-modal-info">
    <div className="work-modal-head">
      <h3>{project.title}</h3>
      <span>
        {project.category} · {project.year}
        {project.client ? ` · ${project.client}` : ""}
      </span>
    </div>
    <dl className="work-modal-meta">
      <div>
        <dt>Role</dt>
        <dd>{project.role}</dd>
      </div>
      <div>
        <dt>Tools</dt>
        <dd>{project.tools.join(", ")}</dd>
      </div>
      <div>
        <dt>Result</dt>
        <dd className="work-modal-result">{project.result}</dd>
      </div>
    </dl>
    {project.quote && (
      <figure className="work-modal-quote">
        <blockquote>{project.quote.text}</blockquote>
        <figcaption>{project.quote.author}</figcaption>
      </figure>
    )}
  </div>
);

/**
 * Lightbox for one project: the video (any aspect) or its raw-vs-final
 * comparison, inside the shared VideoModal shell. Lazy-loaded by Work.tsx, so
 * none of this (nor the player / slider) ships in the initial bundle.
 */
const WorkModal = ({ project, mode, open, onClose }: Props) => {
  const compare = mode === "compare" ? project.compare : undefined;
  return (
    <VideoModal
      open={open}
      onClose={onClose}
      title={compare ? `${project.title}: before and after` : project.title}
      provider={project.provider}
      videoId={project.videoId}
      aspect={project.aspect}
      poster={project.thumb.endsWith(".svg") ? undefined : project.thumb}
      comingSoon={{
        title: "Video coming soon",
        text: "This cut is being finalised. Check back shortly.",
      }}
      closeLabel="Close project"
      footer={<Meta project={project} />}
    >
      {compare ? (
        <BeforeAfter
          before={compare.before}
          after={compare.after}
          alt={`${project.title}, raw footage compared with the final grade`}
        />
      ) : undefined}
    </VideoModal>
  );
};

export default WorkModal;
