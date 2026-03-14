#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/../frontend"

cd "$FRONTEND_DIR"

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

# Auto-detect Tailscale IP if VITE_API_URL is not set
if [ -z "$VITE_API_URL" ]; then
  TAILSCALE_IP=$(tailscale ip -4 2>/dev/null || hostname -I | awk '{print $1}')
  export VITE_API_URL="https://$TAILSCALE_IP:8000"
fi

echo "Starting frontend → API at $VITE_API_URL"
VITE_API_URL="$VITE_API_URL" npm run dev -- --host 0.0.0.0
