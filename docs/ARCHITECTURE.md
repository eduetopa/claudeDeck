# Architecture

## Overview

```
Mobile browser (Tailscale)
        │
        │  HTTPS REST + WSS WebSocket
        ▼
┌─────────────────────┐
│   FastAPI backend   │  :8000
│   (Python, uvicorn) │
└──────┬──────────────┘
       │
       ├── session_manager.py  ── in-memory session registry
       │         │
       │         └── tmux_controller.py  ── subprocess calls to tmux
       │                   │
       │                   └── tmux sessions running `claude`
       │
       ├── git_tools.py  ── git diff / status via subprocess
       ├── file_manager.py  ── filesystem read/write
       └── voice.py  ── faster-whisper transcription
```

---

## Backend

### Session lifecycle

```
POST /sessions
  → session_manager.create_session(name)
    → tmux new-session -d -s claude-{id8} "claude"
    → stored in _sessions dict

POST /chat/{id}
  → session_manager.send_message(id, text)
    → tmux send-keys -t claude-{id8} "text" Enter

DELETE /sessions/{id}
  → tmux kill-session -t claude-{id8}
  → removed from _sessions dict
```

### WebSocket streaming

The WebSocket endpoint polls `tmux capture-pane` every 500 ms and sends only **new lines** (delta) to the client:

```python
# Simplified
last_line_count = 0
while connected:
    output = capture_pane(session_name)
    lines = output.splitlines()
    if len(lines) > last_line_count:
        new_lines = lines[last_line_count:]
        last_line_count = len(lines)
        await ws.send_json({"type": "delta", "content": "\n".join(new_lines)})
    await sleep(0.5)
```

This avoids sending the Claude Code banner and previous output on every message.

### Voice pipeline

```
Mobile browser
  → records audio (MediaRecorder API, WebM/OGG)
  → POST /voice/{session_id} (multipart)
  → backend: faster-whisper transcribes audio
  → backend: send transcribed text to tmux session
  → response: {transcription, ok}
```

Whisper runs locally on CPU. Model is downloaded from HuggingFace on first use and cached in `~/.cache/huggingface/`.

### File access security

`file_manager.py` resolves all paths against `BASE_PATH` and rejects any path that would escape it (path traversal protection):

```python
target = (base / rel_path).resolve()
if not str(target).startswith(str(base)):
    raise PermissionError("Access denied")
```

---

## Frontend

### State management

State is managed with React hooks (no external state library):

```
App
├── sessions[]          ← polled every 10s from GET /sessions
├── activeSession       ← selected session object
├── rightTab            ← "terminal" | "files" | "diff"
└── showRight           ← boolean, right panel visible

ChatWindow (per session)
├── messages[]          ← user + assistant messages
└── wsRef               ← WebSocket connection (reconnects on session change)
```

### WebSocket message handling

```js
// delta: new lines from tmux since last poll
if (msg.type === "delta" && msg.content) {
  const clean = stripAnsi(msg.content)
  // append to last assistant message or create new one
}
```

ANSI escape codes are stripped client-side before display.

### Layout (responsive)

- **Desktop (lg+):** Three-column layout — sidebar + chat + right panel side by side
- **Mobile:** Single column, sidebar opens as an overlay, right panel takes full width when open

---

## Data flow diagram

```
User types message
      │
      ▼
ChatWindow.handleSend()
      │
      ▼
POST /chat/{session_id}  {message: "..."}
      │
      ▼
tmux send-keys -t claude-{id} "..." Enter
      │
      ▼ (async, ~500ms poll)
tmux capture-pane -t claude-{id} -p -S -3000
      │
      ▼
WebSocket sends {type: "delta", content: "new lines"}
      │
      ▼
ChatWindow appends to assistant message (stripped of ANSI)
```

---

## Security considerations

- App is designed to run on a private Tailscale network only
- Both frontend and backend use HTTPS (self-signed cert)
- File access is sandboxed to `BASE_PATH`
- No authentication layer (assumed private network)
- tmux session names include only the first 8 chars of a UUID

For public or multi-user deployments, add authentication (e.g. HTTP Basic Auth in the FastAPI middleware).
