# ClaudeDeck

Mobile-first web interface to control [Claude Code](https://claude.ai/code) running in WSL Ubuntu from any device on your local network or via Tailscale.

## Features

- **Multiple sessions** — each conversation runs in its own tmux session
- **Real-time output** — WebSocket streaming of live Claude terminal output
- **Voice input** — hold-to-record, local Whisper transcription (no cloud API needed)
- **Git diff viewer** — syntax-highlighted diffs with modified file list
- **File explorer** — browse, view, and upload files to the project directory
- **Mobile-first UI** — responsive layout that works well on phones and tablets
- **Secure access** — HTTPS on both frontend and backend, designed for Tailscale

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Python FastAPI, WebSockets |
| Transcription | faster-whisper (local, no API key) |
| Terminal | tmux session management |
| Access | Tailscale / local network |

## Quick Start

See [docs/SETUP.md](docs/SETUP.md) for full setup instructions.

```bash
# Backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
./scripts/start-backend.sh

# Frontend
cd frontend && npm install
./scripts/start-frontend.sh
```

## Project Structure

```
claudedeck/
  backend/
    main.py              # FastAPI app, REST + WebSocket routes
    session_manager.py   # tmux session registry (in-memory)
    tmux_controller.py   # tmux subprocess wrappers
    git_tools.py         # git diff / status helpers
    file_manager.py      # file list / read / write
    voice.py             # faster-whisper transcription
    requirements.txt
  frontend/
    src/
      App.jsx            # root layout (sidebar + chat + right panel)
      api.js             # all API / WebSocket helpers
      components/
        SessionList.jsx  # session sidebar with create/restart/stop
        ChatWindow.jsx   # chat messages + WebSocket live updates
        TerminalView.jsx # raw tmux pane output stream
        VoiceRecorder.jsx# hold-to-record via MediaRecorder API
        DiffViewer.jsx   # syntax-highlighted git diffs
        FileExplorer.jsx # file tree with upload support
        FileViewer.jsx   # file viewer with line numbers
  docs/
    SETUP.md             # installation and configuration
    USAGE.md             # feature guide
    ARCHITECTURE.md      # technical design
    TESTING.md           # testing and troubleshooting guide
```

## Documentation

- [Setup Guide](docs/SETUP.md)
- [Usage Guide](docs/USAGE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Testing & Troubleshooting](docs/TESTING.md)

## License

MIT
