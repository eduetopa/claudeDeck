#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/../backend"

cd "$BACKEND_DIR"

if [ ! -f ".venv/bin/activate" ]; then
  echo "Creating virtual environment..."
  python3 -m venv .venv
fi

source .venv/bin/activate
pip install -q -r requirements.txt

if [ ! -f "cert.pem" ] || [ ! -f "key.pem" ]; then
  echo "Generating SSL certificate..."
  TAILSCALE_IP=$(tailscale ip -4 2>/dev/null || echo "127.0.0.1")
  openssl req -x509 -newkey rsa:2048 \
    -keyout key.pem -out cert.pem \
    -days 365 -nodes \
    -subj "/CN=$TAILSCALE_IP" \
    -addext "subjectAltName=IP:$TAILSCALE_IP,IP:127.0.0.1" 2>/dev/null
  echo "Certificate generated for $TAILSCALE_IP"
fi

export BASE_PATH="${BASE_PATH:-$HOME/repos}"
export GIT_REPO="${GIT_REPO:-$HOME/repos}"
export WHISPER_MODEL="${WHISPER_MODEL:-base}"
export WHISPER_DEVICE="${WHISPER_DEVICE:-cpu}"

echo "Starting backend on https://0.0.0.0:8000"
uvicorn main:app \
  --host 0.0.0.0 \
  --port 8000 \
  --ssl-keyfile key.pem \
  --ssl-certfile cert.pem \
  --reload
