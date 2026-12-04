#!/usr/bin/env bash
set -euo pipefail

echo "============================================================"
echo "  EDU RACING CHAMPIONSHIP - LOCAL SETUP & LAUNCHER"
echo "============================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js not found. Please install Node.js >= 20."
  exit 1
fi

if [ ! -f ".env" ]; then
  echo "[INFO] Creating .env from .env.example..."
  cp .env.example .env
  echo "[IMPORTANT] Review .env settings before running in production."
fi

if [ ! -d "node_modules" ]; then
  echo "[INFO] Installing dependencies..."
  npm install
fi

echo "[INFO] Starting development servers (web + server)..."
npm run dev
