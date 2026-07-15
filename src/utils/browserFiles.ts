import type { FlowMakerProject } from "../types/project";
import { useAppStore } from "../state/useAppStore";

export function readAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const cleanup = () => {
      audio.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
    audio.onloadedmetadata = () => {
      const duration = audio.duration;
      cleanup();
      if (Number.isFinite(duration) && duration > 0) resolve(duration);
      else reject(new Error("The browser could not determine this audio file's duration."));
    };
    audio.onerror = () => {
      cleanup();
      reject(new Error("This audio file is not supported by your browser."));
    };
    audio.src = url;
  });
}

export function downloadProject(): void {
  const store = useAppStore.getState();
  const project = store.currentProject;
  if (!project) throw new Error("No project is open.");
  store.setSaveState("saving");
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${project.name.replace(/[^a-z0-9_-]+/gi, "-") || "flowmaker-project"}.flowmaker.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  store.setSaveState("saved");
}

export async function readProjectFile(file: File): Promise<FlowMakerProject> {
  const value: unknown = JSON.parse(await file.text());
  if (!value || typeof value !== "object" || !("schemaVersion" in value) || !("id" in value)) {
    throw new Error("That file is not a valid FlowMaker project backup.");
  }
  return value as FlowMakerProject;
}
