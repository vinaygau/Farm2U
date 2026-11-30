from fastapi import APIRouter, HTTPException, Form, File, UploadFile
from typing import Optional, List
from services.supabase_service import supabase_service
from database.supabase import supabase_client
from utils.logger import get_logger
import uuid
import datetime

router = APIRouter()
logger = get_logger("routes.conversations")

# Local storage cache for messages if Supabase client is not configured
MOCK_CHAT_DB = {}
MOCK_CONVERSATIONS = []

@router.post("/conversations")
def get_or_create_conversation(
    customer_name: str = Form(...),
    farmer_id: int = Form(...),
    farmer_name: str = Form(...)
):
    logger.info(f"Initiating conversation with farmer #{farmer_id} ({farmer_name}) for customer '{customer_name}'")
    
    # Try querying Supabase
    if supabase_client:
        try:
            # Check if conversation exists
            res = supabase_client.table("conversations").select("*").eq("farmer_id", farmer_id).eq("customer_name", customer_name).execute()
            if res.data:
                return res.data[0]
            
            # Create new
            new_conv = {
                "id": str(uuid.uuid4()),
                "customer_name": customer_name,
                "farmer_id": farmer_id,
                "last_message": "Conversation started",
                "unread_count": 0
            }
            res_insert = supabase_client.table("conversations").insert(new_conv).execute()
            return res_insert.data[0]
        except Exception as e:
            logger.error(f"Supabase conversation error: {e}. Falling back to mock database...")
            
    # Mock fallback
    conv_id = f"conv-{farmer_id}"
    existing = next((c for c in MOCK_CONVERSATIONS if c["id"] == conv_id), None)
    if existing:
        return existing
        
    new_conv = {
        "id": conv_id,
        "customer_name": customer_name,
        "farmer_id": farmer_id,
        "last_message": "Conversation started",
        "last_message_at": "Just now",
        "unread_count": 0
    }
    MOCK_CONVERSATIONS.append(new_conv)
    if conv_id not in MOCK_CHAT_DB:
        MOCK_CHAT_DB[conv_id] = [
            {"id": "m1", "sender_role": "model", "content": f"Hello! Farmer {farmer_name} joined the chat. How can I help you?", "created_at": "Just now", "status": "read"}
        ]
    return new_conv

@router.get("/conversations")
def list_conversations(farmer_name: Optional[str] = None, farmer_id: Optional[int] = None):
    logger.info(f"Listing conversations for farmer_name={farmer_name}, farmer_id={farmer_id}")
    
    if supabase_client:
        try:
            query = supabase_client.table("conversations").select("*")
            if farmer_id is not None:
                query = query.eq("farmer_id", farmer_id)
            res = query.execute()
            
            # In Supabase, if we want to filter by farmer name without ID, we can do client-side filtering
            # since the table records farmer_id
            if farmer_name:
                name_map = {}
                f_id = name_map.get(farmer_name)
                if f_id is not None:
                    return [c for c in res.data if c.get("farmer_id") == f_id]
            return res.data
        except Exception as e:
            logger.error(f"Failed to list Supabase conversations: {e}")
            
    # Mock fallback filtering
    if farmer_id is not None:
        return [c for c in MOCK_CONVERSATIONS if c["farmer_id"] == farmer_id]
    elif farmer_name is not None:
        name_map = {}
        f_id = name_map.get(farmer_name)
        if f_id is not None:
            return [c for c in MOCK_CONVERSATIONS if c["farmer_id"] == f_id]
            
    return MOCK_CONVERSATIONS

@router.get("/conversations/{conversation_id}/messages")
def get_messages(conversation_id: str):
    if supabase_client:
        try:
            res = supabase_client.table("messages").select("*").eq("conversation_id", conversation_id).order("created_at").execute()
            return res.data
        except Exception as e:
            logger.error(f"Failed to fetch Supabase messages: {e}")
            
    return MOCK_CHAT_DB.get(conversation_id, [])

@router.post("/conversations/{conversation_id}/messages")
async def send_message(
    conversation_id: str,
    sender_role: str = Form(...),
    content: str = Form(...),
    file: Optional[UploadFile] = File(None)
):
    logger.info(f"New message in {conversation_id} from {sender_role}: '{content}'")
    attachment_url = None
    
    if file:
        logger.info(f"Attached file: {file.filename}")
        attachment_url = f"file_upload:{file.filename}"
        # Simulating file upload to static files / storage
        
    created_at = datetime.datetime.now().strftime("%I:%M %p")
    
    if supabase_client:
        try:
            new_msg = {
                "id": str(uuid.uuid4()),
                "conversation_id": conversation_id,
                "sender_role": sender_role,
                "content": content,
                "attachment_url": attachment_url,
                "status": "sent"
            }
            res = supabase_client.table("messages").insert(new_msg).execute()
            
            # Update last message in conversation
            supabase_client.table("conversations").update({
                "last_message": content,
                "last_message_at": datetime.datetime.now().isoformat()
            }).eq("id", conversation_id).execute()
            
            return res.data[0]
        except Exception as e:
            logger.error(f"Failed to insert Supabase message: {e}")
            
    # Mock fallback
    new_msg = {
        "id": str(uuid.uuid4()),
        "sender_role": sender_role,
        "content": content,
        "attachment_url": attachment_url,
        "created_at": created_at,
        "status": "sent"
    }
    
    if conversation_id not in MOCK_CHAT_DB:
        MOCK_CHAT_DB[conversation_id] = []
        
    MOCK_CHAT_DB[conversation_id].append(new_msg)
    
    # Update last message in conversation list
    for conv in MOCK_CONVERSATIONS:
        if conv["id"] == conversation_id:
            conv["last_message"] = content
            conv["last_message_at"] = created_at
            if sender_role == "customer":
                conv["unread_count"] += 1
                
    return new_msg

# ── CUSTOMER PROFILES DATASTORE ──
MOCK_CUSTOMER_PROFILES = {}

@router.get("/customers/{name}")
def get_customer_profile(name: str):
    logger.info(f"Fetching profile for customer: '{name}'")
    # Return matched profile or construct a default
    profile = MOCK_CUSTOMER_PROFILES.get(name)
    if not profile:
        profile = {
            "name": name,
            "email": f"{name.lower().replace(' ', '')}@farm2u.com",
            "phone": "",
            "location": "Not specified",
            "avatar": "👤",
            "membership": "Regular Customer",
            "orders_count": 1,
            "total_spent": 150,
            "preferences": "None"
        }
        MOCK_CUSTOMER_PROFILES[name] = profile
    return profile

@router.post("/customers/{name}")
def update_customer_profile(
    name: str,
    email: str = Form(...),
    phone: str = Form(...),
    location: str = Form(...),
    avatar: str = Form(...),
    preferences: str = Form(...)
):
    logger.info(f"Updating profile for customer: '{name}'")
    profile = MOCK_CUSTOMER_PROFILES.get(name)
    if not profile:
        profile = {
            "name": name,
            "membership": "Regular Customer",
            "orders_count": 1,
            "total_spent": 150
        }
    
    profile.update({
        "name": name,
        "email": email,
        "phone": phone,
        "location": location,
        "avatar": avatar,
        "preferences": preferences
    })
    
    MOCK_CUSTOMER_PROFILES[name] = profile
    return profile

