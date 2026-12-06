# EDU RACING CHAMPIONSHIP — ULTIMATE EDITION V3.0

**ONE GAME. ALL SUBJECTS. ENDLESS LEARNING.**

An integrated 3D arcade racing & educational assessment platform supporting Solo Race, Real-Time Multiplayer, Classroom Championship (40+ students), Homework Mode, Universal No-Code Game Generator, and Dynamic Content without redeployment.

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 20.0.0` (verified on `v24.11.1`)
- npm `>= 10.0.0` (verified on `11.6.2`)
- PostgreSQL 15+ or Supabase project

### 1. Configure Environment
```bash
cp .env.example .env
```
Fill in your Supabase / PostgreSQL and optional Gemini API keys in `.env` (never commit `.env`).

### 2. Install & Run
- **Windows:** Double-click `START-GAME.bat` or run:
  ```powershell
  npm install
  npm run dev
  ```
- **macOS / Linux:**
  ```bash
  chmod +x start-game.sh
  ./start-game.sh
  ```

## Project Structure
- `apps/web` — React + TypeScript + Vite + Tailwind CSS + Three.js + Zustand + PWA
- `apps/server` — Express + Socket.IO + TypeScript + Zod server-authoritative backend
- `packages/shared` — Shared schemas, contracts, and constants
- `packages/game-engine` — Modular 3D Racing, Physics, Track, Input, AI, and Audio engine
- `packages/question-engine` — 16-type Dynamic Question & Smart Assessment engine
- `database/` — PostgreSQL/Supabase migrations, RLS policies, and seed data

## Local Demo Accounts (Standalone Store)
- **Teacher**: `teacher@eduracing.local` / `Teacher123!`
- **Student**: `student@eduracing.local` / `Student123!`
- **Super Admin**: `admin@eduracing.local` / `Admin123!`

*(Change or replace passwords in production before publishing.)*

## Documentation
- [MASTER_SPEC.md](MASTER_SPEC.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md)
- [TEST_REPORT.md](TEST_REPORT.md)
- [KNOWN_ISSUES.md](KNOWN_ISSUES.md)
- [SECURITY.md](SECURITY.md)
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- [TEACHER_GUIDE.md](TEACHER_GUIDE.md)
- [STUDENT_GUIDE.md](STUDENT_GUIDE.md)
- [CHANGELOG.md](CHANGELOG.md)
