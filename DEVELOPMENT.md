# FlowMaker Development

FlowMaker is a private, browser-only React application for creating vertical promotional lyric videos. Supabase provides owner-authenticated cloud storage; browser-selected files are not uploaded until the user explicitly chooses an upload action in a later stage.

## Requirements

- A current Node.js LTS release
- A modern Chromium browser is recommended; WebGPU will provide the best performance in later transcription and rendering stages

No Rust, Tauri, Python, Visual Studio Build Tools, native FFmpeg installation, Docker, Electron, or backend is required.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
npm run preview
```

Vercel should use `npm run build` with `dist` as the output directory. `vercel.json` provides an SPA fallback.

## Project Layout

- `src/components` shared React UI
- `src/pages` main application screens
- `src/state` Zustand application state
- `src/types` browser-safe project types
- `src/utils` browser file and general helpers
- `src/auth` owner-only Supabase authentication and recovery UI
- `src/lib` validated Supabase browser client
- `supabase/schema.sql` database, private buckets, triggers, and RLS policies

## Browser Conversion Stage Completed

- Removed the Tauri application, Rust commands and build artifacts, Python placeholders, native project/export directories, desktop scripts, and every `@tauri-apps` dependency.
- Preserved the existing React screens, Zustand state, error boundary, vertical preview, song section selector, and dark styling.
- Replaced native audio selection with a browser file input supporting browser-decodable audio including MP3, WAV, and M4A.
- Replaced permanent filesystem paths with session-scoped Blob URLs and cleanup.
- Replaced native project open/save dialogs with browser JSON import and Blob download.
- Removed hard-coded H.264/AAC and output-folder assumptions until browser rendering capabilities are implemented and verified.
- Added responsive styling and a static Vercel configuration.
- Kept TypeScript strict mode enabled.

## Cloud Persistence Stage 1 Completed

- Added the Supabase browser client using only the anonymous client key.
- Added explicit validation for `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ALLOWED_EMAIL`; missing configuration shows a setup screen and does not break the build.
- Added persistent email/password sessions, owner email and verified-email checks, logout, password reset requests, recovery-link handling, and helpful errors.
- Added no registration UI. Create the one owner account in the Supabase dashboard and disable new-user signups in Supabase Auth after it exists.
- Added all requested Postgres tables, owner foreign keys, indexes, update triggers, and per-operation RLS policies.
- Added six private Storage buckets and owner-folder policies. Objects must start with the authenticated user ID.
- Added `.env.example`; actual credentials remain ignored by Git.
- Added ESLint and explicit lint/typecheck scripts.

## Supabase Setup

1. Create a Supabase project and create the owner under Authentication > Users.
2. Confirm the owner's email, then disable public user signups in the Supabase Auth settings.
3. Open the SQL editor and run all of `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local`.
5. Add the project URL, anonymous key, and the exact confirmed owner email. Never use a service-role key here.
6. Add the local and deployed site URLs to Supabase Auth redirect URL settings so recovery links return to FlowMaker.
7. Configure the same three `VITE_` variables in the Vercel dashboard.

## Verification

Completed successfully:

```bash
npm install
npm run lint
npm run typecheck
npm run build
```

The generated production output is in `dist`. The production preview returns the FlowMaker HTML document over HTTP.

## Current Stage Boundary

- The current waveform preserves the Stage 1 visual section selector; decoded Web Audio waveform data belongs to Stage 2.
- Project JSON backup stores metadata and edit state, but not the selected audio file. IndexedDB Blob persistence and autosave belong to Stage 2, so reopened Stage 1 projects require the song to be selected again.
- Transcription is informational only in Stage 1. Real Transformers.js Whisper worker transcription belongs to Stage 3; no fake lyrics or progress are generated.
- Remotion preview and browser rendering are not claimed or mocked in Stage 1.

## Next: Cloud Persistence Stage 2

- Add permanent media library records and private Storage uploads
- Validate media type, extension, and size
- Add upload progress, cancellation, retry, thumbnails, tagging, and deletion
- Retrieve private assets using short-lived signed URLs
