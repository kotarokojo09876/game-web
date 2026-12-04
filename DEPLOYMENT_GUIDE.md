# DEPLOYMENT GUIDE — EDU RACING CHAMPIONSHIP

## Target Production Topology
- **Frontend (`apps/web`)**: Vercel or Netlify (static SPA + PWA assets, HTTPS)
- **Backend (`apps/server`)**: Railway, Render, Google Cloud Run, or VPS with WebSocket/WSS support (sticky sessions or Redis adapter if scaled horizontally)
- **Database, Auth & Storage**: Supabase (PostgreSQL 15+, Supabase Auth, Supabase Storage)

## Deployment Steps (Summary)
1. Push repository to GitHub (verify `.env` is ignored).
2. Create a Supabase project and run migrations in `database/migrations/` in numeric order.
3. Run seeds in `database/seeds/` (`001_initial_catalog.sql`, `002_english_x_conditional_sentences.sql`).
4. Configure Backend environment variables (`PORT`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, optional `GEMINI_API_KEY`, optional `REDIS_URL`).
5. Deploy `apps/server` (or build with root `Dockerfile` / `docker-compose.yml`).
6. Configure Frontend environment variables (`VITE_API_URL`, `VITE_WS_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and deploy `apps/web`.
7. Verify `/health` and `/ready` endpoints, HTTPS/WSS handshake, login, dynamic content loading, and No-Redeployment updates.

## Operational Considerations
- **Free-Tier Limits**: Free hosting tiers may sleep on inactivity (causing WebSocket drops) and cap concurrent connections/DB storage. Use an always-on instance for live 40-student classroom sessions.
- **No Redeployment Principle**: Teachers add/edit subjects, question banks, and games in the dashboard; changes persist in PostgreSQL without rebuilding or redeploying frontend/backend code.
- **Rollback**: Tag releases in GitHub and keep database migrations backward-compatible (never run destructive drops on live production data without a verified backup).
