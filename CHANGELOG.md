# CHANGELOG

## [1.0.0] - 2026-12-06 (Phases 06–20 — Complete Platform & Kurmer 2025/2026)
### Added
- Full SMA English Kurikulum Merdeka 2025/2026 curriculum & automatic question banks for Kelas X, XI, and XII (`003_english_sma_kurmer_2025_2026.sql` + `PersistentStore`).
- 360° 3D interactive Garage (`Garage3DPreview.tsx`) with paint & accent customization.
- 16-type Dynamic Question Renderer (`QuestionRenderer.tsx`), in-race autopilot-safe quiz overlay, Web Audio SFX (`soundEngine.ts`), and server-side evaluation + Certificate ID issuance.
- 20 Hz server-authoritative Socket.IO multiplayer & Classroom Championship (`RoomManager`, `MultiplayerPage.tsx`) with QR Code join (`QrCodeCard.tsx`), Teacher Spectator Mode, and reconnect recovery.
- Teacher Dashboard (`TeacherDashboardPage.tsx`) with 6-Step No-Code Game Generator, Smart CSV/TSV/JSON Import, Gemini AI Studio, Classrooms, Homework, Analytics CSV export, and JSON backup/restore.
- Student Center, Leaderboard, Achievements, Super Admin Health panel, PWA Service Worker (`sw.js`), IndexedDB offline solo cache, and 40-player load test suite.

## [0.2.0] - 2026-12-04 (Phases 02–05 — Playable 3D Racing, Physics, Controls & AI)
### Added
- Parametric spline `TrackLayout` generator for all 6 original circuits + `constrainToTrackBarrier` + `resolveVehicleCollisions` + `computeAIInput` in `packages/game-engine`.
- Three.js 3D renderer (`RacingCanvas.tsx`, `VehicleMeshFactory.ts`, `TrackSceneBuilder.ts`) with 3rd-person smoothed chase camera, FOV speed warp, pooled particles, countdown, minimap, and finish results.
- Multi-touch Pointer Events mobile controls (`TouchControlsOverlay.tsx`) with scroll prevention & pointercancel/blur safety.
- Playable Solo Race setup & Quick Play (`/play/solo`, `/play/quick`) plus Vite `host: true` for LAN mobile access.

## [0.1.0] - 2026-12-04 (Phase 01 — Project Foundation)
### Added
- Monorepo architecture (`apps/web`, `apps/server`, `packages/shared`, `packages/game-engine`, `packages/question-engine`).
- Complete `MASTER_SPEC.md`, `ARCHITECTURE.md`, `SECURITY.md`, `DEPLOYMENT_GUIDE.md`, and user guides.
- Initial PostgreSQL / Supabase relational migration (`database/migrations/001_initial_schema.sql`) with RLS policies, indexes, and immutable match snapshot tables.
- Initial seed data (`database/seeds/001_catalog_and_vehicles_tracks.sql` & `002_english_x_conditional_sentences.sql`) with 8 vehicles, 6 tracks, and 30 verified English Grade X Conditional Sentences questions.
- Strict TypeScript configuration, ESLint, Vitest unit test suites, Docker configuration, and cross-platform startup scripts (`START-GAME.bat`, `start-game.sh`).
