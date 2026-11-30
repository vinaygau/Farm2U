import os
import tempfile
import threading
from pathlib import Path
from typing import Optional

from config import config
from utils.logger import get_logger

logger = get_logger("services.speech_service")


class SpeechService:
    def __init__(self) -> None:
        self._whisper_model = None
        self._whisper_lock = threading.Lock()

    def _get_whisper_model(self):
        if self._whisper_model is None:
            with self._whisper_lock:
                if self._whisper_model is None:
                    try:
                        from faster_whisper import WhisperModel
                    except ImportError as exc:
                        raise RuntimeError(
                            "Speech recognition dependency is missing. Install ai-backend/requirements.txt."
                        ) from exc
                    logger.info("Loading Whisper model %s on CPU", config.WHISPER_MODEL)
                    self._whisper_model = WhisperModel(
                        config.WHISPER_MODEL,
                        device="cpu",
                        compute_type="int8",
                    )
        return self._whisper_model

    def transcribe(self, audio_path: str, language: Optional[str] = None) -> str:
        model = self._get_whisper_model()
        language_code = (language or "").split("-")[0].lower() or None
        segments, _ = model.transcribe(
            audio_path,
            language=language_code,
            vad_filter=True,
            beam_size=1,
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()
        if not text:
            raise ValueError("No speech was detected. Try speaking closer to the microphone.")
        return text

    def synthesize(self, text: str, language: str = "en-IN") -> str:
        try:
            import pyttsx3
        except ImportError as exc:
            raise RuntimeError(
                "Offline speech synthesis dependency is missing. Install ai-backend/requirements.txt."
            ) from exc

        output_dir = Path(tempfile.gettempdir()) / "farm2u-audio"
        output_dir.mkdir(parents=True, exist_ok=True)
        fd, output_path = tempfile.mkstemp(prefix="reply-", suffix=".wav", dir=output_dir)
        os.close(fd)

        try:
            driver = "sapi5" if os.name == "nt" else None
            engine = pyttsx3.init(driverName=driver) if driver else pyttsx3.init()
            voices = engine.getProperty("voices") or []
            language_prefix = language.split("-")[0].lower()
            matching_voice = next(
                (
                    voice
                    for voice in voices
                    if language_prefix in (getattr(voice, "id", "") + " " + getattr(voice, "name", "")).lower()
                ),
                None,
            )
            if matching_voice:
                engine.setProperty("voice", matching_voice.id)
            engine.setProperty("rate", 175)
            engine.save_to_file(text, output_path)
            engine.runAndWait()
            engine.stop()
            if not os.path.exists(output_path) or os.path.getsize(output_path) < 44:
                raise RuntimeError("The system speech engine did not create an audio file.")
            return output_path
        except Exception:
            try:
                os.remove(output_path)
            except OSError:
                pass
            raise


speech_service = SpeechService()
