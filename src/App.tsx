import { ErrorBoundary } from "./components/ErrorBoundary";
import { Shell } from "./components/Shell";
import { HomePage } from "./pages/HomePage";
import { SongImportPage } from "./pages/SongImportPage";
import { useAppStore } from "./state/useAppStore";

export function App() {
  const activeScreen = useAppStore((state) => state.activeScreen);

  return (
    <ErrorBoundary>
      <Shell>
        {activeScreen === "home" && <HomePage />}
        {activeScreen === "song-import" && <SongImportPage />}
        {activeScreen === "editor" && <SongImportPage />}
      </Shell>
    </ErrorBoundary>
  );
}
