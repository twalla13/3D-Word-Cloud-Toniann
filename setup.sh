#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# --- dependency checks ---
command -v python3 &>/dev/null || { echo "Error: python3 not found. Install from https://python.org"; exit 1; }
command -v npm    &>/dev/null || { echo "Error: npm not found. Install from https://nodejs.org"; exit 1; }

# --- backend setup ---
echo "→ Setting up backend..."
if [ ! -d "$SCRIPT_DIR/backend/.venv" ]; then
  python3 -m venv "$SCRIPT_DIR/backend/.venv"
fi
"$SCRIPT_DIR/backend/.venv/bin/pip" install -U pip setuptools wheel
"$SCRIPT_DIR/backend/.venv/bin/pip" install -r "$SCRIPT_DIR/backend/requirements.txt"

# --- frontend setup ---
echo "→ Setting up frontend..."
npm install --prefix "$SCRIPT_DIR/frontend"

# --- cleanup on any exit ---
BACKEND_PID=""
cleanup() {
  if [ -n "$BACKEND_PID" ]; then
    kill "$BACKEND_PID" 2>/dev/null
  fi
}
trap cleanup EXIT INT TERM

# --- start backend (background) ---
echo "→ Starting backend..."
cd "$SCRIPT_DIR/backend"
.venv/bin/uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# --- health check: poll /docs up to 20s before starting frontend ---
echo "→ Waiting for backend..."
WAIT=0
until curl -sf http://localhost:8000/docs &>/dev/null; do
  sleep 1
  WAIT=$((WAIT + 1))
  if [ "$WAIT" -ge 20 ]; then
    echo "Error: backend did not start within 20 seconds"
    exit 1
  fi
done

echo ""
echo "  Backend:  http://localhost:8000"
echo "  API docs: http://localhost:8000/docs"
echo "  Frontend: http://localhost:5173"
echo ""
echo "  Press Ctrl+C to stop both servers."
echo ""

# --- start frontend (foreground — Ctrl+C here shuts everything down) ---
echo "→ Starting frontend..."
cd "$SCRIPT_DIR/frontend"
npm run dev
