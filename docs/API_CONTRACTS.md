# API & REALTIME CONTRACTS — EDU RACING CHAMPIONSHIP

## REST API (Phase 01 Active Endpoints)
- `GET /health` -> `{ ok: true, data: { status: "healthy", service, uptimeSec }, timestamp }`
- `GET /ready` -> `{ ok: true, data: { ready: true, databaseConfigured, aiConfigured }, timestamp }`
- `GET /api/v1/catalog/vehicles` -> Returns all 8 original vehicle specs
- `GET /api/v1/catalog/tracks` -> Returns all 6 original track specs

## Socket.IO Realtime Events
- Phase 01 active: `system:connected`, `ping:check`
- Scheduled Phase 11–13: `room:create`, `room:join`, `room:leave`, `room:ready`, `room:update`, `match:countdown`, `match:start`, `player:input`, `match:snapshot`, `player:checkpoint`, `player:lap`, `question:deliver`, `question:answer`, `question:feedback`, `leaderboard:update`, `player:reconnect`, `match:finish`, `match:results`
