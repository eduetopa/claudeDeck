import os
from pathlib import Path


def list_files(base_path: str) -> list[dict]:
    base = Path(base_path).expanduser().resolve()
    if not base.exists():
        return []
    items = []
    for root, dirs, files in os.walk(base):
        # Skip hidden directories and common noise
        dirs[:] = [d for d in dirs if not d.startswith(".") and d not in ("node_modules", "__pycache__", ".git")]
        rel_root = Path(root).relative_to(base)
        for fname in files:
            if fname.startswith("."):
                continue
            fpath = Path(root) / fname
            rel = str(rel_root / fname)
            try:
                stat = fpath.stat()
                items.append({
                    "path": rel,
                    "size": stat.st_size,
                    "modified": stat.st_mtime,
                    "type": "file",
                })
            except OSError:
                pass
    return items


def read_file(base_path: str, rel_path: str) -> str:
    base = Path(base_path).expanduser().resolve()
    target = (base / rel_path).resolve()
    # Prevent path traversal
    if not str(target).startswith(str(base)):
        raise PermissionError("Access denied")
    return target.read_text(errors="replace")


def write_file(base_path: str, rel_path: str, content: bytes) -> None:
    base = Path(base_path).expanduser().resolve()
    target = (base / rel_path).resolve()
    if not str(target).startswith(str(base)):
        raise PermissionError("Access denied")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
