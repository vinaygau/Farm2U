from utils.logger import get_logger
from typing import List, Dict, Any

logger = get_logger("services.memory_service")

class MemoryService:
    def __init__(self):
        # Maps session_id -> list of message turns
        self.sessions: Dict[str, List[Dict[str, Any]]] = {}

    def get_history(self, session_id: str) -> List[Dict[str, Any]]:
        return self.sessions.get(session_id, [])

    def add_turn(self, session_id: str, role: str, content: str):
        if session_id not in self.sessions:
            self.sessions[session_id] = []
        
        self.sessions[session_id].append({"role": role, "content": content})
        
        # Limit history size to last 12 turns (6 user-assistant pairs)
        if len(self.sessions[session_id]) > 12:
            self.sessions[session_id] = self.sessions[session_id][-12:]
            
        logger.info(f"Updated memory logs for session {session_id} (count={len(self.sessions[session_id])})")

memory_service = MemoryService()
