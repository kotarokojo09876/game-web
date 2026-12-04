# MASTER SPECIFICATION — EDU RACING CHAMPIONSHIP (ULTIMATE EDITION V3.0)

**Platform Name:** EDU RACING CHAMPIONSHIP  
**Edition:** ULTIMATE EDUCATIONAL GAME PLATFORM  
**Slogan:** ONE GAME. ALL SUBJECTS. ENDLESS LEARNING.  
**Core Principle:** ONE GAME ENGINE — UNLIMITED SUBJECTS — NO REDEPLOYMENT FOR CONTENT CHANGES.

---

## A. Role & Engineering Standards

Built to professional production standards covering Full-Stack Web Development, 3D Game Engineering, Vehicle Physics, Real-Time Multiplayer Networking, Software Architecture, UI/UX, Database Engineering, EdTech & Assessment, AI Integration, Cybersecurity, DevOps, and QA. All features must be implemented with real, runnable, verified code—no static mockups, fake multiplayer, or hardcoded quiz content.

## B. Project Identity & Core Concept

- One Website, One Game Engine, Unlimited Learning Content.
- Multiple Teachers, Multiple Subjects, Multiple Classrooms.
- Real-Time Multiplayer + Classroom Championship + Solo & Homework Modes.
- No-Code Game Generator & No Redeployment for Content Changes.
- Ease of content management like Quizizz/Kahoot/Wordwall paired with original 3D arcade racing gameplay.

## C. Website & Game Reference

- Reference concept URL: `https://racing-creativemontion-topgear.ai.studio/`
- All vehicles, tracks, audio, UI, and visual assets are original creations; no copyrighted assets or branding are copied.

## D. Core Development Principles

Modular separation across:
1. Core Racing Engine (`packages/game-engine`)
2. Vehicle Physics Engine (`packages/game-engine`)
3. Track Engine (`packages/game-engine`)
4. Rendering Engine (`packages/game-engine` / `apps/web`)
5. Audio Engine (`packages/game-engine`)
6. Input Controller (`packages/game-engine`)
7. AI Opponent Engine (`packages/game-engine`)
8. Multiplayer Network Engine (`apps/server` + `apps/web`)
9. Dynamic Question Engine (`packages/question-engine`)
10. Content Management System, Game Generator, Assessment Engine, Classroom Management, Teacher Dashboard, Student Center, Admin Dashboard, Reporting Engine, AI Question Generator (`apps/web` + `apps/server` + `database`).

## E. Technology Stack

- **Frontend:** React, TypeScript (strict), Vite, Tailwind CSS, Three.js / React Three Fiber, Zustand, React Router, Web Audio API, IndexedDB, LocalStorage (non-sensitive prefs only), PWA.
- **Backend:** Node.js, Express.js, TypeScript, Socket.IO, REST API, WebSocket, server-authoritative multiplayer architecture.
- **Database:** Supabase PostgreSQL, Supabase Auth, Supabase Storage, SQL Migrations, Row Level Security (RLS), Indexing, Transactions. Optional Redis for horizontal scaling.
- **AI Integration:** Gemini API (server-side only, structured JSON output, Zod schema validation, rate limiting, cost control).
- **Testing:** ESLint, `tsc --noEmit`, Vitest, Integration Testing, Playwright, Load Testing, Accessibility & Security Testing.
- **Deployment:** Vercel/Netlify (frontend), Railway/Render/Cloud Run (backend), Supabase (DB/Auth/Storage), Docker, GitHub.

## F. Visual Design & Art Direction

- Premium 3D arcade racing, futuristic esports, cinematic lighting, neon accents, dynamic shadows, clean typography, selective glassmorphism.
- Palette: Midnight Navy (`#0B1021`), Electric Blue (`#2563EB`), Cyan (`#06B6D4`), Neon Purple (`#9333EA`), Gold (`#F59E0B`), Dark Graphite (`#111827`), Racing Red (`#EF4444`).
- Graphics Quality presets: `Low`, `Medium`, `High`, `Ultra`, `Auto`.

## G. Main Menu System

18 functional routes/entries: Quick Play, Solo Race, Multiplayer, Classroom Championship, Team Championship, Join Game, Game Library, Garage, Track Selection, Learning Center, Homework, Leaderboard, Achievements, Student Center, Teacher Login, Settings, How to Play, Exit Race / Return to Home. Admin routes strictly RBAC-protected.

## H. 3D Racing Engine

Third-person chase camera, fixed-timestep simulation (`60 Hz` client physics / `20–30 Hz` server authoritative tick), acceleration, braking, reverse, steering, drift, traction, friction, collision, road boundary, off-road slowdown, nitro boost, speed limit, checkpoints, lap counting, finish line, countdown, timer, reset/respawn, camera smoothing, speed effects, particles, tire smoke, skid marks.

## I. Vehicle & Garage System

8 original vehicles: `Thunder GT`, `Neon Falcon`, `Crimson Racer`, `Shadow X`, `Velocity RS`, `Arctic Storm`, `Golden Vortex`, `Quantum ZX`. Garage with 360 preview, paint/wheel/decal customization, upgrades, stats, and **Equal Performance Mode** for fair classroom assessment.

## J. Track & Environment System

6 original tracks: `Tropical Coast`, `Desert Velocity`, `Neon Metropolis`, `Alpine Rush`, `Jungle Expedition`, `Space Circuit`. Each with start/finish lines, checkpoints, AI racing path, boundaries, spawn/respawn points, lap config, and minimap.

## K. Responsive Control System

Keyboard (`WASD`/Arrows, `Space` Nitro, `R` Reset, `Esc` Pause) + Mobile/Tablet multi-touch Pointer Events (Left, Right, Accelerator, Brake, Nitro, Reset, Menu), touch-action prevention, focus-loss safety, Auto Acceleration, Assisted Steering, Sensitivity, Adjustable Button Size, Simplified Controls, Optional Tilt Steering.

## L. Solo Player Mode

Quick Race, Practice Race, Learning Race, Time Trial, Academic Challenge, Championship Series. AI opponents (`Beginner`, `Easy`, `Normal`, `Hard`, `Expert`) without rubber-band teleportation. Offline solo support via IndexedDB for permitted downloaded content.

## M. Real Multiplayer Mode

Real-time Socket.IO (`2`, `3`, `4`, `5–10`, and `40+` classroom players), Create/Join Room, Public/Private, Room Code, QR Code, Ready status, Host controls, Server-authoritative simulation, Client-side prediction, Server reconciliation, Interpolation, Rate limiting, Reconnect recovery.

## N. Classroom Championship

40+ student room target (validated by load tests). Teacher flow (select material/bank/track/laps/duration/weights -> create room -> share code/QR -> live monitor -> projector Spectator Mode -> export report). Individual, Team (fair average scoring), and Inter-Class championships.

## O. Educational Gameplay Mechanics

Checkpoint Challenge, Quiz Pit Stop, Nitro Question Challenge, Learning Gate, Final Question Challenge, Academic Only Mode. Safe vehicle state during quizzes (auto-steering / pit stop / fair slowdown). Does not pause other multiplayer players.

## P. Question Type System

16 question types with dedicated renderers: Multiple Choice, Multiple Response, True/False, Matching, Drag & Drop (+ button fallback), Fill in the Blank, Short Answer, Sentence Arrangement, Picture Quiz, Audio Listening Quiz, Video Quiz, Reading Comprehension, Mathematical Equation (KaTeX/LaTeX), Numerical (tolerance), Table & Graph Interpretation, Essay (manual grading).

## Q–S. Universal Dynamic Content & No Redeployment

- Supports all education levels (PAUD to Higher Ed + custom) and unlimited subjects/topics.
- Initial Seed: 30 English Conditional Sentences questions (Zero, First, Second, Third) for Grade X SMA/SMK, stored in `database/seeds/` and loaded from DB—never hardcoded in game components.
- Immutable question/rule snapshots created when a match starts.

## T–X. No-Code Game Generator, Question Bank, Smart Import, AI Studio & Game Library

- 6-step Wizard with autosave & draft recovery.
- Question Bank with C1–C6, LOTS/MOTS/HOTS, Literacy/Numeracy, versioning, soft-delete/archiving.
- Smart Import (XLSX, CSV, JSON, DOCX, PDF, TXT, Copy-Paste) with MIME/size validation, preview, conflict detection, and rollback.
- Optional AI Question Generator (backend Gemini API only, structured JSON, rate limit, teacher review mandatory).
- Game Library with categories, visibility (`Private`, `Unlisted`, `Shared`, `Public`), permanent Game URLs vs temporary Room Codes.

## Y–AC. Multi-User Auth, Dashboards, Classrooms, Student Center & Homework

- 4 roles: `Super Administrator`, `Teacher`, `Student`, `Guest Player`.
- Backend + Supabase RLS enforcement; teacher workspace isolation.
- Permanent Classrooms vs temporary Multiplayer Rooms.
- Homework mode with server-validated deadlines, attempt limits, and grading strategies (`First`, `Latest`, `Highest`, `Average`).

## AD–AG. Assessment, Analytics, Rewards & Certificates

- Default 70% Academic / 30% Race Performance (customizable, sum = 100%, or 100% Academic Only Mode).
- Academic Score = `(earned_weight / assigned_weight) * 100`.
- Championship Score = `Academic * w_acad + Race * w_race`.
- Analytics (min, max, mean, median, mastery %, item analysis, distractor analysis, cognitive level breakdown, CSV/XLSX/PDF export).
- Idempotent rewards, podium + confetti, automated verifiable certificates (Certificate ID + QR code).

## AH–AS. Audio, DB Schema, API/Socket Contracts, Resilience, PWA, Performance, A11y, Branding, Security, Anti-Cheat, Backup & Admin

- Full Web Audio API synthesizer/mixer with autoplay policy compliance.
- Normalized PostgreSQL schema with migrations, RLS, indexes, transactions, and snapshot tables.
- Strict Zod-validated REST API & Socket.IO event contracts.
- Reconnect & grace period without duplicate identity or rewards.
- PWA with IndexedDB offline solo support (no secret caching).
- WCAG 2.2 AA accessibility, custom school branding (sanitized, no custom JS/HTML), strict security & student data minimization, server-authoritative anti-cheat, schema-versioned backup/restore, and protected Super Admin health/monitoring dashboard.

## AT–AZ. Error Handling, QA, Acceptance Tests, Deliverables & 20-Phase Roadmap

- Zero unfunctional buttons, zero fake stats, zero invented test results.
- 13 Mandatory Acceptance Tests (`AT-1` through `AT-13`).
- 20 structured development phases in a single monorepo (`edu-racing-championship`).
- Final deliverable includes verified source code, builds, docs, scripts, and clean `EDU-RACING-CHAMPIONSHIP-ULTIMATE-FINAL.zip` (without secrets or `node_modules`).
