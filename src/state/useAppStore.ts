import { create } from "zustand";
import type { FlowMakerProject, SongInfo } from "../types/project";
import { createDefaultProject } from "../utils/projectFactory";

type SaveState = "idle" | "saving" | "saved" | "error";
type Screen = "home" | "song-import" | "editor";

type AppState = {
  currentProject: FlowMakerProject | null;
  audioUrl: string | null;
  activeScreen: Screen;
  saveState: SaveState;
  errorMessage: string | null;
  createProject: (name?: string) => void;
  loadProject: (project: FlowMakerProject) => void;
  setSong: (audioUrl: string, songInfo: SongInfo) => void;
  setSection: (sectionStart: number, sectionEnd: number) => void;
  setScreen: (screen: Screen) => void;
  setSaveState: (saveState: SaveState) => void;
  setError: (message: string | null) => void;
};

function touch(project: FlowMakerProject): FlowMakerProject {
  return { ...project, updatedAt: new Date().toISOString() };
}

export const useAppStore = create<AppState>((set) => ({
  currentProject: null,
  audioUrl: null,
  activeScreen: "home",
  saveState: "idle",
  errorMessage: null,
  createProject: (name) =>
    set({
      currentProject: createDefaultProject(name),
      audioUrl: null,
      activeScreen: "song-import",
      saveState: "idle",
      errorMessage: null,
    }),
  loadProject: (project) =>
    set(() => ({
      currentProject: project,
      audioUrl: null,
      activeScreen: "song-import",
      saveState: "saved",
      errorMessage: null,
    })),
  setSong: (audioUrl, songInfo) =>
    set((state) => {
      if (!state.currentProject) return state;
      const sectionEnd = Math.min(30, songInfo.duration);
      return {
        currentProject: touch({
          ...state.currentProject,
          name: state.currentProject.name === "Untitled Project" ? songInfo.title : state.currentProject.name,
          songInfo,
          sectionStart: 0,
          sectionEnd,
        }), audioUrl,
      };
    }),
  setSection: (sectionStart, sectionEnd) =>
    set((state) => ({
      currentProject: state.currentProject
        ? touch({ ...state.currentProject, sectionStart, sectionEnd })
        : state.currentProject,
    })),
  setScreen: (activeScreen) => set({ activeScreen }),
  setSaveState: (saveState) => set({ saveState }),
  setError: (errorMessage) => set({ errorMessage }),
}));
