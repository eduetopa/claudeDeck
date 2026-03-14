import uuid
from datetime import datetime
from typing import Optional
import tmux_controller as tmux


_sessions: dict[str, dict] = {}


def _tmux_name(session_id: str) -> str:
    return f"claude-{session_id[:8]}"


def create_session(name: str) -> dict:
    session_id = str(uuid.uuid4())
    tname = _tmux_name(session_id)
    tmux.create(tname)
    session = {
        "id": session_id,
        "name": name,
        "tmux_name": tname,
        "status": "running",
        "created_at": datetime.utcnow().isoformat(),
    }
    _sessions[session_id] = session
    return session


def list_sessions() -> list[dict]:
    for s in _sessions.values():
        s["status"] = "running" if tmux.session_exists(s["tmux_name"]) else "stopped"
    return list(_sessions.values())


def get_session(session_id: str) -> Optional[dict]:
    return _sessions.get(session_id)


def delete_session(session_id: str) -> bool:
    s = _sessions.pop(session_id, None)
    if s is None:
        return False
    tmux.kill(s["tmux_name"])
    return True


def restart_session(session_id: str) -> bool:
    s = _sessions.get(session_id)
    if s is None:
        return False
    tmux.kill(s["tmux_name"])
    tmux.create(s["tmux_name"])
    s["status"] = "running"
    return True


def send_message(session_id: str, text: str) -> bool:
    s = _sessions.get(session_id)
    if s is None:
        return False
    tmux.send_keys(s["tmux_name"], text)
    return True


def get_output(session_id: str) -> str:
    s = _sessions.get(session_id)
    if s is None:
        return ""
    return tmux.capture_pane(s["tmux_name"])
