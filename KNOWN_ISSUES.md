# KNOWN ISSUES & ENVIRONMENT LIMITATIONS

## Phase 01 Observations
1. **Reference Website Inaccessible**: The reference URL `https://racing-creativemontion-topgear.ai.studio/` could not be retrieved or inspected from web search / sandboxed environment. Phase 01 and upcoming 3D visual/gameplay implementations proceed strictly from the full `MASTER_SPEC.md` with 100% original assets.
2. **Docker CLI Not Installed Locally**: `docker` is not available on the current Windows host (`CommandNotFoundException`), so `Dockerfile` and `docker-compose.yml` have been authored per specification but not locally built/executed yet.
3. **Database & External Services Not Provisioned Yet**: Supabase/PostgreSQL (`DATABASE_URL`, `SUPABASE_URL`) and optional `GEMINI_API_KEY` are not yet connected to a live instance; server `/ready` reports `databaseConfigured: false` until `.env` is configured.
4. **Windows npm Optional Peer Resolution**: Installing dependencies on Windows with `npm` required `--legacy-peer-deps` to bypass an unreachable/502 optional peer (`webdriverio` from `@vitest/browser`) while keeping native platform binaries (`@rollup/rollup-win32-x64-msvc`, `@tailwindcss/oxide-win32-x64-msvc`).
5. **Phase-Scoped Features**: Solo 3D Racing (`/play/quick`, `/play/solo`), Garage catalog, Track selection, Settings, How to Play, and Home are active (Phases 01–05). In-race quiz integration, No-Code Game Generator, Teacher/Student dashboards, real-time Socket.IO multiplayer rooms, and cloud deployment remain scheduled for Phases 06–20.
6. **Vite Bundle Chunking**: `apps/web` production build emits a Vite informational warning that the main JS chunk (`779.20 kB`, due to `three`) exceeds 500 kB; dynamic code-splitting for 3D scenes is planned in Phase 18 (Performance Optimization).
