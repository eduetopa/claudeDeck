import os
import tempfile
from faster_whisper import WhisperModel

_model: WhisperModel | None = None


def _get_model() -> WhisperModel:
    global _model
    if _model is None:
        model_size = os.environ.get("WHISPER_MODEL", "base")
        device = os.environ.get("WHISPER_DEVICE", "cpu")
        _model = WhisperModel(model_size, device=device)
    return _model


def transcribe(audio_bytes: bytes, filename: str = "audio.webm") -> str:
    ext = filename.rsplit(".", 1)[-1] if "." in filename else "webm"
    model = _get_model()
    with tempfile.NamedTemporaryFile(suffix=f".{ext}", delete=False) as f:
        f.write(audio_bytes)
        tmp_path = f.name
    try:
        segments, _ = model.transcribe(tmp_path, beam_size=5)
        return " ".join(s.text.strip() for s in segments)
    finally:
        os.unlink(tmp_path)
