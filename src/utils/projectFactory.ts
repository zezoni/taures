import type { FlowMakerProject } from "../types/project";
import { createId } from "./id";

export function createDefaultProject(name = "Untitled Project"): FlowMakerProject {
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,
    id: createId("project"),
    name,
    createdAt: now,
    updatedAt: now,
    sectionStart: 0,
    sectionEnd: 30,
    lyrics: [],
    media: [],
    hooks: [],
    selectedTemplate: "minimal-center",
    templateSettings: {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: 72,
      fontWeight: 700,
      textColor: "#f7f7f2",
      highlightColor: "#76e4f7",
      textPositionX: 50,
      textPositionY: 58,
      textAlign: "center",
      textShadow: true,
      backgroundBox: false,
      uppercase: false,
      lineSpacing: 1.1,
      animationIntensity: 0.5,
    },
    exportSettings: {
      resolution: "1080x1920",
      frameRate: 30,
      quality: "standard",
      filenamePattern: "{song-title}_{template}_{variation-number}.mp4",
    },
  };
}
