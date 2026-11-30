import httpx
from typing import Any, Dict, List

from config import config
from utils.logger import get_logger

logger = get_logger("services.ollama_service")


class OllamaUnavailable(RuntimeError):
    pass


class OllamaModelMissing(RuntimeError):
    pass


class OllamaService:
    async def call_chat(
        self,
        system_instruction: str,
        history: List[Dict[str, Any]],
        user_message: str,
    ) -> str:
        messages = [{"role": "system", "content": system_instruction}]
        for turn in history:
            role = turn.get("role")
            content = turn.get("content")
            if role in {"user", "assistant"} and isinstance(content, str) and content.strip():
                messages.append({"role": role, "content": content})
        messages.append({"role": "user", "content": user_message})

        url = f"{config.OLLAMA_HOST.rstrip('/')}/api/chat"
        logger.info("Sending chat request to Ollama model %s", config.OLLAMA_MODEL)
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(180.0, connect=5.0)) as client:
                response = await client.post(
                    url,
                    json={
                        "model": config.OLLAMA_MODEL,
                        "messages": messages,
                        "stream": False,
                    },
                )
        except (httpx.ConnectError, httpx.TimeoutException) as exc:
            logger.exception("Ollama is unavailable")
            raise OllamaUnavailable(
                f"Cannot reach Ollama at {config.OLLAMA_HOST}. Start Ollama and try again."
            ) from exc

        if response.status_code == 404:
            raise OllamaModelMissing(
                f"Ollama model '{config.OLLAMA_MODEL}' is missing. Run: ollama pull {config.OLLAMA_MODEL}"
            )
        if response.is_error:
            logger.error("Ollama returned %s: %s", response.status_code, response.text)
            raise OllamaUnavailable(
                f"Ollama returned HTTP {response.status_code}: {response.text[:500]}"
            )

        try:
            reply = response.json().get("message", {}).get("content", "").strip()
        except (ValueError, AttributeError) as exc:
            raise OllamaUnavailable("Ollama returned an invalid chat response.") from exc
        if not reply:
            raise OllamaUnavailable("Ollama returned an empty response.")
        return reply


ollama_service = OllamaService()
