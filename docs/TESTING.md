# Testing & Troubleshooting Guide

## Pre-flight checklist

Before opening the app on your phone, verify each service is running:

```bash
# 1. Backend responding
curl -sk https://localhost:8000/sessions
# Expected: []

# 2. Frontend serving
curl -sk https://localhost:5173 -o /dev/null -w "%{http_code}"
# Expected: 200

# 3. tmux available
tmux list-sessions 2>&1
# Expected: "no server running" or a list of sessions

# 4. claude CLI available
which claude && claude --version
# Expected: path + version string
```

---

## Testing each feature

### 1. Create a session

1. Open the app → tap the hamburger menu (mobile) or look at the left sidebar
2. Tap **+ New Session** → type `test` → press Enter
3. **Expected:** session appears in the list with a green dot
4. **Verify in terminal:**
   ```bash
   tmux list-sessions
   # Should show: claude-xxxxxxxx: 1 windows
   ```

### 2. Send a text message

1. Select the `test` session
2. Type `hello` in the input box → press Enter
3. **Expected:** "hello" appears as a user message (right, blue bubble)
4. Wait 1–2 seconds → Claude's response starts appearing (left, gray bubble)
5. **Verify in terminal:**
   ```bash
   tmux capture-pane -t $(tmux list-sessions -F "#{session_name}" | head -1) -p | tail -20
   # Should show Claude's response
   ```

### 3. Terminal view

1. With an active session, tap the **terminal** tab
2. **Expected:** raw tmux pane output appears, auto-scrolling
3. Send another message → terminal should update within ~500 ms

### 4. Voice input

> Requires HTTPS. If the mic button does nothing, see the HTTPS troubleshooting section below.

1. Tap the **terminal** tab to watch output
2. In the chat, **hold** the microphone button
3. Say a short phrase (e.g. "what is two plus two")
4. **Release** the button
5. **Expected:**
   - The button shows a spinner while processing
   - Your message appears in the chat
   - Claude responds
6. **First use:** Whisper downloads the model (~150 MB). Wait for it to finish.

### 5. Git diff

1. Make a change to any file in `GIT_REPO`
2. Tap the **diff** tab
3. **Expected:** the modified file appears in the left column
4. Tap the file → diff renders with green (+) and red (-) lines
5. Tap **Refresh** to reload

### 6. File explorer

1. Tap the **files** tab
2. **Expected:** directory tree loads from `BASE_PATH`
3. Tap a folder to expand it
4. Tap a file → file contents load with line numbers
5. Tap the back arrow (top-left of viewer) to return to the tree

### 7. File upload

1. In the **files** tab, tap **Upload**
2. Select any file from your phone
3. **Expected:** file appears in the explorer after a page refresh

### 8. Restart session

1. In the session sidebar, tap **Restart** on any session
2. **Expected:** session status briefly goes gray then back to green
3. **Verify:**
   ```bash
   tmux list-sessions
   # Session should still exist, but creation time resets
   ```

### 9. Stop session

1. Tap **Stop** on a session
2. **Expected:** session disappears from the list
3. **Verify:**
   ```bash
   tmux list-sessions
   # Session should be gone
   ```

---

## Troubleshooting

### "Create session" button does nothing

**Cause:** Browser is blocking HTTP→HTTPS mixed content (frontend on HTTPS calling HTTP backend).

**Fix:** Make sure the backend is also running with SSL:
```bash
# Check what protocol the backend is on
curl -s http://localhost:8000/sessions   # should fail
curl -sk https://localhost:8000/sessions # should return []
```

If the HTTP version works, regenerate the cert and restart with `--ssl-keyfile / --ssl-certfile`.

---

### Microphone access denied: Cannot read properties of undefined (reading 'getUserMedia')

**Cause:** `navigator.mediaDevices` is `undefined` on non-secure origins (HTTP).

**Fix:**
1. Make sure you're accessing the app via `https://` (not `http://`)
2. Make sure you've accepted the self-signed cert warning for **both** ports:
   - `https://<ip>:8000` → accept cert
   - `https://<ip>:5173` → accept cert
3. Reload the app

---

### Chat fills up with Claude Code banner on every message

**Cause:** Old version sent the full tmux scrollback on every change.

**Fix:** Make sure the backend WebSocket handler sends `type: "delta"` (not `type: "output"`) and the frontend listens for `type: "delta"`. Check `backend/main.py` around line 96 and `frontend/src/components/ChatWindow.jsx` around line 19.

---

### No output in chat / terminal

1. Check the session is running:
   ```bash
   tmux list-sessions
   ```
2. Check the WebSocket is connecting — open browser DevTools → Network → filter WS
3. Check backend logs:
   ```bash
   tail -f /tmp/backend.log
   ```

---

### Whisper model download hangs

The model downloads from HuggingFace on first use. If it hangs:
```bash
# Try a smaller model
export WHISPER_MODEL=tiny
```

Or pre-download manually:
```bash
cd backend && source .venv/bin/activate
python3 -c "from faster_whisper import WhisperModel; WhisperModel('base')"
```

---

### Backend won't start — port already in use

```bash
# Find what's using port 8000
lsof -ti:8000

# Kill it
kill $(lsof -ti:8000)
```

---

## Reading logs

```bash
# Backend logs (real-time)
tail -f /tmp/backend.log

# Frontend logs (real-time)
tail -f /tmp/frontend.log

# tmux session output directly
tmux attach -t $(tmux list-sessions -F "#{session_name}" | head -1)
# Press Ctrl+B then D to detach
```
