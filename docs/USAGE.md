# Usage Guide

## Layout

The app has three panels:

```
┌─────────────┬──────────────────────┬──────────────────┐
│   Sessions  │      Chat            │  Terminal / Files│
│   sidebar   │      window          │  / Diff panel    │
│             │                      │  (expandable)    │
│  [+ New]    │  Messages...         │                  │
│             │                      │                  │
│  Session 1  │                      │                  │
│  Session 2  ├──────────────────────┤                  │
│             │  [input] [mic] [send]│                  │
└─────────────┴──────────────────────┴──────────────────┘
```

On mobile the sidebar and right panel are hidden by default — use the top-right buttons to open them.

---

## Sessions

### Create a session

1. Tap the **☰** (hamburger) icon to open the session sidebar
2. Tap **+ New Session**
3. Type a name and press Enter or tap **Create**
4. A tmux session named `claude-{id}` is created and `claude` is launched in it

### Switch between sessions

Tap any session in the sidebar. Each session keeps its own message history.

### Restart a session

Tap **Restart** next to the session name. This kills the tmux session and creates a fresh one with `claude` running.

### Stop a session

Tap **Stop** next to the session name. The tmux session is killed and removed from the list.

---

## Chat

### Send a text message

Type in the input box at the bottom of the chat window.

- Press **Enter** to send
- Press **Shift+Enter** for a new line
- Tap the **send** button (arrow icon)

Claude's response streams in real time from the tmux pane.

### Send a voice message

1. Hold the **microphone** button
2. Speak your message
3. Release the button

The audio is transcribed locally using Whisper and the resulting text is sent to Claude. The transcription appears in the chat prefixed with a microphone label.

> **Note:** The first voice message triggers Whisper model download (~150 MB for `base`). Subsequent messages are faster.

---

## Terminal view

Click the **terminal** tab in the top-right to see the raw tmux pane output.

- Shows everything Claude outputs, including tool calls, file edits, confirmations
- Auto-scrolls to the latest output
- Updates every 500 ms via WebSocket

---

## Git diff

Click the **diff** tab to see changes in the configured `GIT_REPO` directory.

- Left column: list of modified files with status (`M` modified, `A` added, `D` deleted)
- Right panel: syntax-highlighted unified diff
- Click a file in the list to see its individual diff
- Click **All changes** to see the full diff
- Click **Refresh** to update

---

## File explorer

Click the **files** tab to browse the configured `BASE_PATH` directory.

### Browse files

- Folders expand/collapse on tap
- Tap a file to view its contents with line numbers

### Upload a file

1. Tap **Upload** in the top-right of the file panel
2. Select a file from your device
3. The file is saved to the root of `BASE_PATH`

To upload to a subfolder, the current version uploads to the root only. Future versions will support path selection.

---

## Tips

- Open the **terminal** tab alongside the chat to see exactly what Claude is doing
- Use voice input for longer prompts — it's faster than typing on mobile
- The session status dot (green = running, gray = stopped) updates automatically
- Sessions survive backend restarts only if you don't restart the backend — they live in memory
