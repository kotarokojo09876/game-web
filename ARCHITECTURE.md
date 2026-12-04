# ARCHITECTURE — EDU RACING CHAMPIONSHIP

## 1. Architectural Vision

**One Website — One Game Engine — Unlimited Learning Content — No Redeployment for Content Changes.**

The platform uses a clean monorepo (`npm workspaces`) separating core domain engines from delivery applications (`web` and `server`) and persistent relational storage (`database`).

```text
edu-racing-championship/
├── apps/
│   ├── web/                  # React + TS (strict) + Vite + Tailwind + Three.js + Zustand + PWA
│   └── server/               # Node.js + Express + TS + Socket.IO (Server-Authoritative) + REST API
├── packages/
│   ├── shared/               # Shared TS types, Zod schemas, constants, API & Socket contracts
│   ├── game-engine/          # Core Racing Engine, Fixed-Timestep Physics, Tracks, Vehicles, AI, Audio, Input
│   └── question-engine/      # Dynamic Question Validation, Scoring, Assessment Formulas, Seed Schema
├── database/
│   ├── migrations/           # PostgreSQL / Supabase DDL, Indexes, Triggers, Row Level Security (RLS)
│   └── seeds/                # Initial vehicles, tracks, subjects, 30 English Conditional Sentences items
├── assets/
│   ├── models/               # Original procedural/GLTF vehicle & environment assets
│   ├── textures/             # Compressed textures & UI decals
│   └── audio/                # Original/licensed audio & Web Audio synthesizer presets
├── scripts/                  # Setup, verification, load-test, and packaging scripts
├── tests/                    # Cross-package integration, E2E, and load tests
└── docs/                     # Supplemental technical documentation
```

## 2. Core Principles & Separation of Concerns

1. **Game Engine Independence (`packages/game-engine`)**:
   - Has zero dependency on school subjects, React, or database drivers.
   - Runs a deterministic fixed-timestep physics loop (`FIXED_DT = 1/60s`) usable both on the client (for 60 FPS rendering + client-side prediction) and on the Node.js server (for 20–30 Hz authoritative simulation and anti-cheat validation).
2. **Dynamic Question & Assessment Engine (`packages/question-engine`)**:
   - Pure TypeScript module supporting all 16 question types, tolerance/case-sensitivity rules, partial credit, and the `Academic + Race` Championship Score formulas.
   - Question banks are loaded dynamically from PostgreSQL via REST API and snapshotted into `match_question_snapshots` when a match begins.
3. **Server-Authoritative Multiplayer (`apps/server`)**:
   - Clients send timestamped, sequence-numbered input frames (`player:input`).
   - Server validates rate limits, speed caps, checkpoint progression, lap counts, nitro usage, and academic answers.
   - Server broadcasts compressed world snapshots (`match:snapshot`) at 20–30 Hz; clients perform prediction, reconciliation, and remote vehicle interpolation.
4. **Security & Data Isolation (`database` + `apps/server`)**:
   - Supabase PostgreSQL with Row Level Security (RLS) ensures teachers only access their own workspaces/banks/classrooms unless explicitly shared.
   - Correct answers (`correct_answer`, `explanation`) are stripped from active player payloads until submission/feedback is permitted by match rules.
   - AI Question Studio calls Gemini strictly from `apps/server`; API keys never reach `apps/web`.

## 3. Environment & Technology Notes

- **Package Manager**: `npm` (`>=10`, workspaces) chosen for maximum compatibility across Windows/Linux/CI and `package-lock.json` determinism.
- **Database Strategy**: Primary production target is Supabase PostgreSQL (Auth + DB + Storage + RLS). SQL migrations in `database/migrations/` use standard PostgreSQL 15+ syntax compatible with Supabase and standalone PostgreSQL/Docker for local testing.
- **3D Rendering**: Three.js (imperative engine controller inside React canvas wrapper) for maximum control over object pooling, instanced meshes, LOD, adaptive DPR, and clean disposal.
