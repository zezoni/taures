import type { FlowMakerProject } from "../types/project";
import { formatTime } from "../utils/time";

type Props = {
  project: FlowMakerProject;
  currentTime: number;
};

export function VerticalPreview({ project, currentTime }: Props) {
  const songTitle = project.songInfo?.title ?? "Untitled song";
  const sectionLength = Math.max(0, project.sectionEnd - project.sectionStart);

  return (
    <div className="preview-shell">
      <div className="phone-preview" aria-label="Vertical 1080 by 1920 preview">
        <div className="preview-background">
          <div className="cover-art-placeholder">
            <span>{songTitle.slice(0, 1).toUpperCase()}</span>
          </div>
        </div>
        <div className="preview-copy">
          <p>{songTitle}</p>
          <h2>Lyrics preview</h2>
          <span>{formatTime(currentTime)} / {formatTime(sectionLength)}</span>
        </div>
      </div>
      <small>1080 x 1920 composition preview</small>
    </div>
  );
}
