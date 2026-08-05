#!/usr/bin/env bash
# One-command launcher for the Lately Feed app.
# Usage:  ./run.sh
set -e

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required but not found. Install Node 18+ from https://nodejs.org" >&2
  exit 1
fi

# Install dependencies only when they're missing or out of date.
if [ ! -d node_modules ]; then
  echo "Installing dependencies…"
  npm install --no-audit --no-fund --loglevel=error
fi

echo "Starting Lately… (opens http://localhost:5173)"
exec npx vite --open
