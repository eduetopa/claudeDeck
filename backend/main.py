import asyncio
import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel

import session_manager
import git_tools
import file_manager
import voice

BASE_PATH = os.environ.get("BASE_PATH", os.path.expanduser("~/projects"))
GIT_REPO = os.environ.get("GIT_REPO", os.path.expanduser("~/projects"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(os.path.expanduser(BASE_PATH), exist_ok=True)
    yield


app = FastAPI(title="Claude Voice Chat", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Session endpoints ──────────────────────────────────────────────────────────

class CreateSessionRequest(BaseModel):
    name: str


@app.get("/sessions")
def get_sessions():
    return session_manager.list_sessions()


@app.post("/sessions", status_code=201)
def create_session(req: CreateSessionRequest):
    return session_manager.create_session(req.name)


@app.delete("/sessions/{session_id}")
def delete_session(session_id: str):
    if not session_manager.delete_session(session_id):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


@app.post("/restart/{session_id}")
def restart_session(session_id: str):
    if not session_manager.restart_session(session_id):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


# ── Chat / Voice ───────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str


@app.post("/chat/{session_id}")
def send_chat(session_id: str, req: ChatRequest):
    if not session_manager.send_message(session_id, req.message):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


@app.post("/voice/{session_id}")
async def send_voice(session_id: str, audio: UploadFile = File(...)):
    s = session_manager.get_session(session_id)
    if s is None:
        raise HTTPException(status_code=404, detail="Session not found")
    audio_bytes = await audio.read()
    try:
        text = voice.transcribe(audio_bytes, filename=audio.filename or "audio.webm")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    session_manager.send_message(session_id, text)
    return {"transcription": text, "ok": True}


# ── WebSocket streaming ────────────────────────────────────────────────────────

@app.websocket("/ws/{session_id}")
async def websocket_output(websocket: WebSocket, session_id: str):
    await websocket.accept()
    last_line_count = 0
    try:
        while True:
            output = session_manager.get_output(session_id)
            lines = output.splitlines()
            if len(lines) > last_line_count:
                new_lines = lines[last_line_count:]
                last_line_count = len(lines)
                await websocket.send_json({"type": "delta", "content": "\n".join(new_lines)})
            await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        pass
    except Exception:
        await websocket.close()


# ── Git ────────────────────────────────────────────────────────────────────────

@app.get("/diff")
def get_diff(repo: Optional[str] = None):
    path = repo or GIT_REPO
    return {
        "diff": git_tools.get_diff(path),
        "staged": git_tools.get_staged_diff(path),
        "modified": git_tools.get_modified_files(path),
    }


@app.get("/diff/{filepath:path}")
def get_file_diff(filepath: str, repo: Optional[str] = None):
    path = repo or GIT_REPO
    return {"diff": git_tools.get_file_diff(path, filepath)}


# ── File management ────────────────────────────────────────────────────────────

@app.get("/files")
def list_files(base: Optional[str] = None):
    path = base or BASE_PATH
    return file_manager.list_files(path)


@app.get("/file/{filepath:path}")
def read_file(filepath: str, base: Optional[str] = None):
    path = base or BASE_PATH
    try:
        content = file_manager.read_file(path, filepath)
        return PlainTextResponse(content)
    except PermissionError:
        raise HTTPException(status_code=403, detail="Access denied")
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="File not found")


@app.post("/file/{filepath:path}")
async def upload_file(filepath: str, file: UploadFile = File(...), base: Optional[str] = None):
    path = base or BASE_PATH
    content = await file.read()
    try:
        file_manager.write_file(path, filepath, content)
    except PermissionError:
        raise HTTPException(status_code=403, detail="Access denied")
    return {"ok": True, "path": filepath}
