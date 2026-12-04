# KNOWN ISSUES & ENVIRONMENT LIMITATIONS

## Phase 01 Observations
1. **Reference Website Inaccessible**: The reference URL `https://racing-creativemontion-topgear.ai.studio/` could not be retrieved or inspected from web search / sandboxed environment. Phase 01 and upcoming 3D visual/gameplay implementations proceed strictly from the full `MASTER_SPEC.md` with 100% original assets.
2. **Docker CLI Not Installed Locally**: `docker` is not available on the current Windows host (`CommandNotFoundException`), so `Dockerfile` and `docker-compose.yml` have been authored per specification but not locally built/executed yet.
3. **Database & External Services Not Provisioned Yet**: Supabase/PostgreSQL (`DATABASE_URL`, `SUPABASE_URL`) and optional `GEMINI_API_KEY` are not yet connected to a live instance; server `/ready` reports `databaseConfigured: false` until `.env` is configured.
4. **Windows npm Optional Peer Resolution**: Installing dependencies on Windows with `npm` required `--legacy-peer-deps` to bypass an unreachable/502 optional peer (`webdriverio` from `@vitest/browser`) while keeping native platform binaries (`@rollup/rollup-win32-x64-msvc`, `@tailwindcss/oxide-win32-x64-msvc`).
5. **Phase-Scoped Stubs**: 13 of the 18 main menu routes currently display Phase-scheduled landing views (`PhaseModulePage`) while Garage, Tracks, Settings, How to Play, and Home are active in Phase 01; full interactive modules will be delivered sequentially in Phases 02–18.
