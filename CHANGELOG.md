# CHANGELOG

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
