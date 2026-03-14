const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const WS_URL = BASE_URL.replace(/^http/, "ws");

// Sessions
export const getSessions = () => fetch(`${BASE_URL}/sessions`).then((r) => r.json());
export const createSession = (name) =>
  fetch(`${BASE_URL}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  }).then((r) => r.json());
export const deleteSession = (id) =>
  fetch(`${BASE_URL}/sessions/${id}`, { method: "DELETE" }).then((r) => r.json());
export const restartSession = (id) =>
  fetch(`${BASE_URL}/restart/${id}`, { method: "POST" }).then((r) => r.json());

// Chat
export const sendChat = (sessionId, message) =>
  fetch(`${BASE_URL}/chat/${sessionId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  }).then((r) => r.json());

// Voice
export const sendVoice = (sessionId, audioBlob, filename = "audio.webm") => {
  const form = new FormData();
  form.append("audio", audioBlob, filename);
  return fetch(`${BASE_URL}/voice/${sessionId}`, { method: "POST", body: form }).then((r) =>
    r.json()
  );
};

// WebSocket
export const createWebSocket = (sessionId, onMessage) => {
  const ws = new WebSocket(`${WS_URL}/ws/${sessionId}`);
  ws.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {
      onMessage({ type: "raw", content: e.data });
    }
  };
  return ws;
};

// Git
export const getDiff = () => fetch(`${BASE_URL}/diff`).then((r) => r.json());
export const getFileDiff = (filepath) =>
  fetch(`${BASE_URL}/diff/${filepath}`).then((r) => r.json());

// Files
export const listFiles = () => fetch(`${BASE_URL}/files`).then((r) => r.json());
export const readFile = (filepath) =>
  fetch(`${BASE_URL}/file/${filepath}`).then((r) => r.text());
export const uploadFile = (filepath, file) => {
  const form = new FormData();
  form.append("file", file);
  return fetch(`${BASE_URL}/file/${filepath}`, { method: "POST", body: form }).then((r) =>
    r.json()
  );
};
