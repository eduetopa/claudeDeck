# Setup Guide

## Prerequisites

| Requirement | Check |
|---|---|
| WSL Ubuntu | `uname -r` should show `microsoft` |
| tmux | `tmux -V` → 3.x+ |
| claude CLI | `claude --version` |
| Python 3.11+ | `python3 --version` |
| Node.js 18+ | `node --version` |

Install missing packages:
```bash
sudo apt update && sudo apt install tmux
```

---

## 1. Clone / locate the project

```bash
# If cloning fresh:
git clone <repo-url> claudedeck
cd claudedeck

# Or navigate to existing:
cd ~/repos/claude-voice-chat
```

---

## 2. Backend setup

```bash
cd backend

# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Generate SSL certificate

The backend runs over HTTPS (required for the browser to allow WebSocket + microphone access from HTTPS pages).

```bash
cd backend

# Generate self-signed cert valid for your Tailscale IP
# Replace 100.94.80.59 with your actual Tailscale IP (run: tailscale ip -4)
openssl req -x509 -newkey rsa:2048 \
  -keyout key.pem -out cert.pem \
  -days 365 -nodes \
  -subj "/CN=<YOUR_TAILSCALE_IP>" \
  -addext "subjectAltName=IP:<YOUR_TAILSCALE_IP>,IP:127.0.0.1"
```

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `BASE_PATH` | `~/projects` | Root directory for the file explorer |
| `GIT_REPO` | `~/projects` | Root directory for git diff |
| `WHISPER_MODEL` | `base` | Whisper model size: `tiny`, `base`, `small`, `medium`, `large-v3` |
| `WHISPER_DEVICE` | `cpu` | `cpu` or `cuda` (if you have a GPU) |

### Start the backend

```bash
cd backend
source .venv/bin/activate

BASE_PATH=~/repos GIT_REPO=~/repos \
uvicorn main:app --host 0.0.0.0 --port 8000 \
  --ssl-keyfile key.pem --ssl-certfile cert.pem
```

Or use the helper script:
```bash
./scripts/start-backend.sh
```

Verify: open `https://localhost:8000/sessions` — should return `[]`.

---

## 3. Frontend setup

```bash
cd frontend
npm install
```

### Environment variables

Create `frontend/.env`:
```
VITE_API_URL=https://<YOUR_TAILSCALE_IP>:8000
```

### Start the frontend

```bash
cd frontend
npm run dev -- --host 0.0.0.0
```

Or use the helper script:
```bash
./scripts/start-frontend.sh
```

The dev server will print its HTTPS URL:
```
➜  Network: https://<YOUR_IP>:5173/
```

---

## 4. First-time browser setup (mobile)

Because both servers use self-signed certificates, you need to accept each one **once** in the browser:

1. Open `https://<TAILSCALE_IP>:8000/sessions` → tap **Advanced → Proceed**
2. Open `https://<TAILSCALE_IP>:5173` → tap **Advanced → Proceed**

After accepting both, the app works normally on every subsequent visit.

---

## 5. Helper scripts

```bash
# scripts/start-backend.sh
# scripts/start-frontend.sh
```

See [scripts/](../scripts/) for ready-to-run start scripts.

---

## Updating

```bash
git pull
cd backend && pip install -r requirements.txt
cd frontend && npm install
```

## Uninstall / cleanup

```bash
# Stop tmux sessions created by the app
tmux list-sessions | grep claude- | awk -F: '{print $1}' | xargs -I{} tmux kill-session -t {}

# Remove virtual environment
rm -rf backend/.venv

# Remove node modules
rm -rf frontend/node_modules
```
