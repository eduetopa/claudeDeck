import subprocess
import shlex


def _run(cmd: list[str]) -> tuple[int, str, str]:
    result = subprocess.run(cmd, capture_output=True, text=True)
    return result.returncode, result.stdout, result.stderr


def session_exists(session_name: str) -> bool:
    rc, _, _ = _run(["tmux", "has-session", "-t", session_name])
    return rc == 0


def create(session_name: str) -> None:
    _run(["tmux", "new-session", "-d", "-s", session_name, "claude"])


def send_keys(session_name: str, text: str) -> None:
    _run(["tmux", "send-keys", "-t", session_name, text, "Enter"])


def capture_pane(session_name: str) -> str:
    rc, stdout, _ = _run(["tmux", "capture-pane", "-t", session_name, "-p", "-S", "-3000"])
    if rc != 0:
        return ""
    return stdout


def kill(session_name: str) -> None:
    _run(["tmux", "kill-session", "-t", session_name])


def list_sessions() -> list[str]:
    rc, stdout, _ = _run(["tmux", "list-sessions", "-F", "#{session_name}"])
    if rc != 0:
        return []
    return [s for s in stdout.strip().split("\n") if s]
