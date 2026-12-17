import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Called once when a child throws, e.g. to reset state so the user can retry. */
  onError?: () => void;
}

interface State {
  failed: boolean;
}

/**
 * Keeps a failed lazy chunk (network blip, stale deploy) from unmounting the
 * whole React tree. Without it, a rejected import() inside <Suspense> blanks
 * the entire page.
 */
export default class ChunkErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Failed to load a lazy chunk:", error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
