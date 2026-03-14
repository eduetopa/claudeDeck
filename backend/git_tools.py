import subprocess
import os


def _run(cmd: list[str], cwd: str) -> tuple[int, str]:
    result = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd)
    return result.returncode, result.stdout


def get_diff(repo_path: str) -> str:
    _, out = _run(["git", "diff"], repo_path)
    return out


def get_staged_diff(repo_path: str) -> str:
    _, out = _run(["git", "diff", "--cached"], repo_path)
    return out


def get_modified_files(repo_path: str) -> list[dict]:
    rc, out = _run(["git", "status", "--porcelain"], repo_path)
    if rc != 0:
        return []
    files = []
    for line in out.splitlines():
        if len(line) >= 3:
            status = line[:2].strip()
            path = line[3:].strip()
            files.append({"status": status, "path": path})
    return files


def get_file_diff(repo_path: str, filepath: str) -> str:
    _, out = _run(["git", "diff", "--", filepath], repo_path)
    if not out:
        _, out = _run(["git", "diff", "--cached", "--", filepath], repo_path)
    return out
