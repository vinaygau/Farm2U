import json
import os
import tempfile
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from services.ollama_service import OllamaModelMissing, OllamaUnavailable, ollama_service
from services.speech_service import speech_service
from utils.logger import get_logger

router = APIRouter()
logger = get_logger("routes.voice")
MAX_AUDIO_BYTES = 25 * 1024 * 1024


@router.post("/speech-to-text")
async def speech_to_text(
    file: UploadFile = File(...),
    language: Optional[str] = Form(None),
):
    audio = await file.read()
    if not audio:
        raise HTTPException(status_code=400, detail="The recorded audio is empty.")
    if len(audio) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Audio must be 25 MB or smaller.")

    suffix = Path(file.filename or "recording.webm").suffix.lower()
    if suffix not in {".webm", ".wav", ".ogg", ".mp3", ".m4a", ".mp4"}:
        suffix = ".webm"

    fd, audio_path = tempfile.mkstemp(prefix="farm2u-", suffix=suffix)
    try:
        with os.fdopen(fd, "wb") as audio_file:
            audio_file.write(audio)
        import asyncio
        transcription = await asyncio.to_thread(speech_service.transcribe, audio_path, language)
        return {"status": "success", "transcription": transcription}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Speech transcription failed")
        raise HTTPException(status_code=503, detail=f"Speech transcription failed: {exc}") from exc
    finally:
        try:
            os.remove(audio_path)
        except OSError:
            pass


@router.post("/text-to-speech")
async def text_to_speech(
    text: str = Form(...),
    language: Optional[str] = Form("en-IN"),
):
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text to speak cannot be empty.")
    if len(text) > 5000:
        raise HTTPException(status_code=413, detail="Text to speak must be 5,000 characters or fewer.")
    try:
        import asyncio
        audio_path = await asyncio.to_thread(speech_service.synthesize, text.strip(), language or "en-IN")
        return FileResponse(
            audio_path,
            media_type="audio/wav",
            filename="farm2u-response.wav",
            background=BackgroundTask(lambda: os.path.exists(audio_path) and os.remove(audio_path)),
        )
    except Exception as exc:
        logger.exception("Speech synthesis failed")
        raise HTTPException(status_code=503, detail=f"Speech synthesis failed: {exc}") from exc


@router.post("/voice")
async def voice_command(
    message: str = Form(...),
    session_context_raw: Optional[str] = Form(None),
    history: str = Form("[]"),
):
    context = f"\nCurrent Farm2U session context: {session_context_raw}" if session_context_raw else ""
    try:
        history_data = json.loads(history)
        if not isinstance(history_data, list):
            history_data = []
    except (TypeError, json.JSONDecodeError):
        history_data = []
    try:
        reply = await ollama_service.call_chat(
            "You are Farm2U's concise voice assistant. Answer naturally and clearly for speech." + context,
            history_data,
            message,
        )
        return {"status": "success", "processed_command": message, "reply": reply}
    except OllamaModelMissing as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except OllamaUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
