import { FolderOpen, Plus } from "lucide-react";
import { useRef } from "react";
import { readProjectFile } from "../utils/browserFiles";
import { useAppStore } from "../state/useAppStore";

export function HomePage() {
  const createProject = useAppStore((state) => state.createProject);
  const loadProject = useAppStore((state) => state.loadProject);
  const setError = useAppStore((state) => state.setError);
  const projectInputRef = useRef<HTMLInputElement>(null);

  async function handleOpenProject(file: File | undefined) {
    if (!file) return;
    try {
      loadProject(await readProjectFile(file));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to open project.");
    }
  }

  return (
    <main className="home-page">
      <section className="home-hero">
        <p className="eyebrow">Private browser studio</p>
        <h1>FlowMaker</h1>
        <p>Create vertical lyric videos privately, with owner-only cloud access and a local-first workspace.</p>
        <div className="action-row">
          <button className="primary-button" onClick={() => createProject()}>
            <Plus size={18} /> New Project
          </button>
          <button className="secondary-button" onClick={() => projectInputRef.current?.click()}>
            <FolderOpen size={18} /> Open Project
          </button>
          <input ref={projectInputRef} className="visually-hidden" type="file" accept=".json,.flowmaker,application/json" onChange={(event) => void handleOpenProject(event.target.files?.[0])} />
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Local-first workflow</h2>
          <span>Your media stays in this browser</span>
        </div>
        <p className="empty-state">Create a project or open a previously downloaded FlowMaker JSON backup. IndexedDB project history arrives in Stage 2.</p>
      </section>
    </main>
  );
}
