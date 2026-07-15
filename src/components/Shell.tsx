import { Disc3, FolderOpen, Home, LogOut, Save } from "lucide-react";
import type { ReactNode } from "react";
import { downloadProject } from "../utils/browserFiles";
import { useAppStore } from "../state/useAppStore";
import { supabase } from "../lib/supabase";
import { useAuth } from "../auth/AuthProvider";

type Props = {
  children: ReactNode;
};

export function Shell({ children }: Props) {
  const currentProject = useAppStore((state) => state.currentProject);
  const saveState = useAppStore((state) => state.saveState);
  const errorMessage = useAppStore((state) => state.errorMessage);
  const setScreen = useAppStore((state) => state.setScreen);
  const setError = useAppStore((state) => state.setError);
  const { user } = useAuth();

  async function handleSave() {
    try {
      downloadProject();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save project.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Disc3 size={26} />
          <div>
            <strong>FlowMaker</strong>
            <span>Local lyric video studio</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <button title="Home" onClick={() => setScreen("home")}>
            <Home size={18} /> Home
          </button>
          <button title="Song import" disabled={!currentProject} onClick={() => setScreen("song-import")}>
            <FolderOpen size={18} /> Song
          </button>
          <button title="Save project" disabled={!currentProject} onClick={handleSave}>
            <Save size={18} /> Save
          </button>
          <button title="Log out" onClick={() => void supabase?.auth.signOut()}>
            <LogOut size={18} /> Log out
          </button>
        </nav>

        <div className="status-card">
          <span>Project</span>
          <strong>{currentProject?.name ?? "No project open"}</strong>
          <small>{saveState === "saving" ? "Saving" : saveState === "saved" ? "Saved" : "Ready"}</small>
          <small>{user?.email}</small>
        </div>
      </aside>

      <section className="workspace">
        {errorMessage && (
          <div className="toast" role="alert">
            {errorMessage}
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}
        {children}
      </section>
    </div>
  );
}
