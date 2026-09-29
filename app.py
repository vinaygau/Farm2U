from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import chat, conversations, voice
from config import config
from utils.logger import get_logger

logger = get_logger("app")

# Initialize FastAPI Application
app = FastAPI(
    title="Farms to House AI Backend",
    description="Intelligent Agent backend powered by FastAPI, Ollama (Qwen2.5), and Supabase.",
    version="1.0.0"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to specific frontend origins like http://localhost:5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints
app.include_router(chat.router, tags=["chat"])
app.include_router(conversations.router, prefix="/api", tags=["conversations"])
app.include_router(voice.router, tags=["voice"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Farms to House AI agent backend is operational.",
        "model": config.OLLAMA_MODEL
    }

if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting server on {config.HOST}:{config.PORT}...")
    uvicorn.run(
        "app:app",
        host=config.HOST,
        port=config.PORT,
        reload=True
    )