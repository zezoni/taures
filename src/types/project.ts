export type TimedWord = {
  id: string;
  text: string;
  start: number;
  end: number;
  confidence?: number;
};

export type LyricLine = {
  id: string;
  text: string;
  start: number;
  end: number;
  words: TimedWord[];
};

export type MediaFitMode = "cover" | "contain" | "stretch";
export type MediaKind = "video" | "image";

export type ProjectMedia = {
  id: string;
  name: string;
  kind: MediaKind;
  favorite: boolean;
  fitMode: MediaFitMode;
  durationSeconds?: number;
  imageDurationSeconds?: number;
  scale: number;
  positionX: number;
  positionY: number;
};

export type HookPosition = "top" | "center" | "bottom";

export type ProjectHook = {
  id: string;
  text: string;
  showMode: "beginning" | "throughout";
  position: HookPosition;
  start: number;
  end: number;
  fontFamily: string;
  fontSize: number;
  textAlign: "left" | "center" | "right";
  textShadow: boolean;
  backgroundBox: boolean;
  entranceAnimation: string;
  exitAnimation: string;
};

export type TemplateSettings = {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  textColor: string;
  highlightColor: string;
  textPositionX: number;
  textPositionY: number;
  textAlign: "left" | "center" | "right";
  textShadow: boolean;
  backgroundBox: boolean;
  uppercase: boolean;
  lineSpacing: number;
  animationIntensity: number;
};

export type SongInfo = {
  title: string;
  fileName: string;
  duration: number;
};

export type ExportSettings = {
  resolution: "1080x1920";
  frameRate: 24 | 30 | 60;
  quality: "draft" | "standard" | "high";
  filenamePattern: string;
};

export type FlowMakerProject = {
  schemaVersion: 1;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  songInfo?: SongInfo;
  sectionStart: number;
  sectionEnd: number;
  lyrics: LyricLine[];
  media: ProjectMedia[];
  hooks: ProjectHook[];
  selectedTemplate: string;
  templateSettings: TemplateSettings;
  exportSettings: ExportSettings;
};

export type AudioMetadata = {
  duration: number;
  fileName: string;
};
