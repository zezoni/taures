import { FileAudio, Pause, Play, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VerticalPreview } from "../components/VerticalPreview";
import { WaveformSelector } from "../components/WaveformSelector";
import { useAppStore } from "../state/useAppStore";
import { formatTime } from "../utils/time";
import { downloadProject, readAudioDuration } from "../utils/browserFiles";

export function SongImportPage() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const project = useAppStore((state) => state.currentProject);
  const audioUrl = useAppStore((state) => state.audioUrl);
  const setSong = useAppStore((state) => state.setSong);
  const setSection = useAppStore((state) => state.setSection);
  const setError = useAppStore((state) => state.setError);

  useEffect(() => () => {
    const currentUrl = useAppStore.getState().audioUrl;
    if (currentUrl) URL.revokeObjectURL(currentUrl);
  }, []);

  if (!project) {
    return (
      <main className="center-state">
        <h1>No project open</h1>
        <p>Create or open a project from Home.</p>
      </main>
    );
  }

  async function handleSelectAudio(file: File | undefined) {
    if (!file) return;
    try {
      const duration = await readAudioDuration(file);
      const previousUrl = useAppStore.getState().audioUrl;
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      setSong(URL.createObjectURL(file), {
        title: file.name.replace(/\.[^.]+$/i, ""),
        fileName: file.name,
        duration,
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to import audio.");
    }
  }

  async function togglePlayback() {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      await audioRef.current.play();
      setIsPlaying(true);
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }

  async function handleSave() {
    try {
      downloadProject();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save project.");
    }
  }

  const duration = project.songInfo?.duration ?? 0;
  const sectionCurrentTime = Math.max(0, currentTime - project.sectionStart);

  return (
    <main className="editor-layout">
      <section className="song-column">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Stage 1</p>
            <h1>Song Import</h1>
          </div>
          <button className="secondary-button" onClick={handleSave}>
            <Save size={18} /> Save Project
          </button>
        </div>

        <section className="panel import-panel">
          <button className="primary-button" onClick={() => audioInputRef.current?.click()}>
            <FileAudio size={18} /> Import Audio
          </button>
          <input ref={audioInputRef} className="visually-hidden" type="file" accept="audio/*,.mp3,.wav,.m4a" onChange={(event) => void handleSelectAudio(event.target.files?.[0])} />
          {project.songInfo ? (
            <div className="song-details">
              <strong>{project.songInfo.fileName}</strong>
              <span>Duration {formatTime(project.songInfo.duration)}</span>
              <span>Loaded privately from this browser session</span>
            </div>
          ) : (
            <p className="empty-state">Choose an MP3 or WAV file to start the project.</p>
          )}
        </section>

        {project.songInfo && (
          <section className="panel">
            <div className="transport-row">
              <button className="icon-button" title={isPlaying ? "Pause" : "Play"} onClick={togglePlayback}>
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <span>{formatTime(currentTime)}</span>
              <span className="muted">Section {formatTime(project.sectionStart)} to {formatTime(project.sectionEnd)}</span>
            </div>
            <audio
              ref={audioRef}
              src={audioUrl ?? undefined}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onEnded={() => setIsPlaying(false)}
            />
            <WaveformSelector duration={duration} sectionStart={project.sectionStart} sectionEnd={project.sectionEnd} onChange={setSection} />
          </section>
        )}

        <section className="panel transcription-card">
          <div>
            <h2>Transcribe Lyrics</h2>
            <p>Browser-based Whisper transcription will be added in Stage 3 after audio storage and waveform support.</p>
          </div>
        </section>
      </section>

      <VerticalPreview project={project} currentTime={sectionCurrentTime} />
    </main>
  );
}
