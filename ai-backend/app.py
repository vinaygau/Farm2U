from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx

from config import config
from routes import chat, conversations, voice, external_api
from utils.logger import get_logger

logger = get_logger("app")

app = FastAPI(
    title="Farm2U AI Backend",
    description="Farm2U chat and speech services powered by local Ollama and Whisper.",
    version="1.3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, tags=["chat"])
app.include_router(conversations.router, prefix="/api", tags=["conversations"])
app.include_router(voice.router, tags=["voice"])
app.include_router(external_api.router)


@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Farm2U AI backend is operational.",
        "model": config.OLLAMA_MODEL,
    }


@app.get("/health/ai")
async def ai_health():
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(5.0, connect=2.0)) as client:
            response = await client.get(f"{config.OLLAMA_HOST.rstrip('/')}/api/tags")
        response.raise_for_status()
        models = response.json().get("models", [])
        installed = any(model.get("name") == config.OLLAMA_MODEL for model in models)
        return {
            "status": "ready" if installed else "model_missing",
            "ollama": "connected",
            "model": config.OLLAMA_MODEL,
            "model_installed": installed,
        }
    except Exception as exc:
        logger.warning("AI health check failed: %s", exc)
        return {
            "status": "unavailable",
            "ollama": "unreachable",
            "model": config.OLLAMA_MODEL,
            "detail": str(exc),
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host=config.HOST, port=config.PORT, reload=False)



