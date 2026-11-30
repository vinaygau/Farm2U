from fastapi import APIRouter, HTTPException, Form, File, UploadFile
from typing import Optional
import json
from models.schemas import ChatRequest, ChatResponse, ActionResponse
from services.intent_service import intent_service
from services.supabase_service import supabase_service
from services.rag_service import rag_service
from services.ollama_service import OllamaModelMissing, OllamaUnavailable, ollama_service
from utils.logger import get_logger
from utils.helpers import format_product_list, format_farm_list
import re

router = APIRouter()
logger = get_logger("routes.chat")

# Load system prompt
SYSTEM_PROMPT_PATH = "prompts/system_prompt.txt"
try:
    with open(SYSTEM_PROMPT_PATH, "r", encoding="utf-8") as f:
        SYSTEM_PROMPT = f.read()
except Exception:
    SYSTEM_PROMPT = (
        "You are the friendly Farms to House shopping assistant. "
        "Answer questions only using the provided database contexts and faq data."
    )

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    message: str = Form(...),
    history: str = Form("[]"),
    session_context_raw: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    try:
        history_data = json.loads(history)
    except Exception:
        history_data = []

    logger.info(f"Received user query: '{message}' (history count={len(history_data)})")
    
    session_context = ""
    if session_context_raw:
        try:
            ctx_data = json.loads(session_context_raw)
            session_context = "\n[USER SESSION CONTEXT]\n"
            if ctx_data.get("user"):
                u = ctx_data["user"]
                session_context += "- Signed-in user context is available.\n"
            if ctx_data.get("activeTab"):
                session_context += f"- Current Page Tab: {ctx_data['activeTab']}\n"
            if ctx_data.get("viewingProduct"):
                p = ctx_data["viewingProduct"]
                session_context += f"- Currently viewing Product Details: Name: {p.get('name')}, Price: ₹{p.get('price')} per {p.get('unit')}, Farmer: {p.get('farmer')}, Rating: {p.get('rating')}\n"
            if ctx_data.get("viewingFarm"):
                f = ctx_data["viewingFarm"]
                session_context += f"- Currently viewing Farmer Profile: Farm: {f.get('name')}, Farmer: {f.get('farmer')}, Location: {f.get('location')}, practices: {', '.join(f.get('practices', []))}\n"
            if ctx_data.get("cart"):
                cart_list = ctx_data["cart"]
                if len(cart_list) > 0:
                    items_str = ", ".join([f"{item.get('name')} x{item.get('qty')}" for item in cart_list])
                    session_context += f"- Shopping Basket / Cart items: {items_str}\n"
                else:
                    session_context += "- Shopping Basket is currently empty.\n"
        except Exception as e:
            logger.error(f"Failed to parse session context: {e}")
            
    file_context = ""
    if file:
        logger.info(f"Received file attachment: {file.filename} ({file.content_type})")
        file_bytes = await file.read()
        file_context = f"\n[ATTACHED FILE]\nThe user has attached a file: '{file.filename}' ({file.content_type}, size: {len(file_bytes)} bytes)."
            
    # 1. Intent Classification
    intent = intent_service.classify_intent(message)
    logger.info(f"Classified intent: '{intent}'")
    
    context = ""
    action = None
    
    # 2. Tool routing and Context Enrichment based on Intent
    if intent == "Order Tracking":
        # Extract digits as order ID
        match = re.search(r"\d+", message)
        order_id = match.group(0) if match else "1001" # Default to 1001 mock for testing
        order_details = supabase_service.get_order(order_id)
        context = f"Context: Database lookup for Order #{order_id} returned: {order_details}"
        
    elif intent == "Order Cancellation":
        match = re.search(r"\d+", message)
        order_id = match.group(0) if match else "1002"
        cancel_details = supabase_service.cancel_order(order_id)
        context = f"Context: Database Order Cancel result for Order #{order_id}: {cancel_details}"
        
    elif intent == "Mandi Prices":
        # Check city in query
        city = "Local area"
        if "pune" in message.lower():
            city = "Local area"
        elif "mumbai" in message.lower():
            city = "Local area"
            
        # Check vegetable in query
        veg = None
        for crop in ["Onion", "Tomato", "Potato", "Garlic"]:
            if crop.lower() in message.lower():
                veg = crop
                break
                
        prices = supabase_service.get_mandi_prices(city, veg)
        context = f"Context: Live Mandi price listings in {city} for {veg or 'all crops'}: {prices}"
        
    elif intent == "Product Search":
        # Check category
        category = None
        if "vegetable" in message.lower():
            category = "vegetables"
        elif "fruit" in message.lower():
            category = "fruits"
        elif "dairy" in message.lower() or "milk" in message.lower():
            category = "dairy"
            
        # Clean query
        query = None
        for item in ["onion", "tomato", "strawberry", "milk", "mango", "egg", "potato"]:
            if item in message.lower():
                query = item
                break
                
        products = supabase_service.search_products(category=category, query=query)
        context = f"Context: Available fresh products in database match criteria:\n{format_product_list(products)}"
        
    elif intent == "Product Recommendation":
        # Suggest categories
        products = supabase_service.search_products()
        context = f"Context: Catalog recommendation inventory:\n{format_product_list(products)}"
        
    elif intent == "Farm Search":
        query = None
        for farm_keyword in ["Demo", "Demo", "Demo", "nilgiri", "Demo"]:
            if farm_keyword in message.lower():
                query = farm_keyword
                break
        farms = supabase_service.search_farms(query)
        context = f"Context: Local growers and farm partner listings:\n{format_farm_list(farms)}"
        
    elif intent in ["Customer Support", "Farmer Support"]:
        policies = rag_service.search_policies(message)
        context = f"Context: Platform support documentation and FAQs:\n{policies}"
        
    elif intent == "Weather":
        context = "Context: Weather reports inside residential areas: Local area (Sunny, 28°C), Local area (Moderate rain showers, 22°C), Local area (Humid breeze, 30°C)."
        
    # 3. Return a structured add-to-cart action when an external chat requests a purchase.
    lower_message = message.lower()
    requests_cart_change = bool(re.search(r"\b(add|put|buy|purchase|order)\b", lower_message))
    is_tracking_or_cancellation = bool(re.search(r"\b(track|tracking|status|cancel|cancellation|history)\b", lower_message))
    if requests_cart_change and not is_tracking_or_cancellation:
        product_terms = {
            "onion": ("onion", "onions"),
            "tomato": ("tomato", "tomatoes"),
            "strawberry": ("strawberry", "strawberries"),
            "milk": ("milk",),
            "mango": ("mango", "mangoes"),
            "egg": ("egg", "eggs"),
            "potato": ("potato", "potatoes"),
        }
        matched_term = next(
            (term for term, variants in product_terms.items() if any(variant in lower_message for variant in variants)),
            None,
        )
        if matched_term:
            products = supabase_service.search_products(query=matched_term)
            if products:
                qty_match = re.search(r"\d+", message)
                quantity = max(1, int(qty_match.group(0))) if qty_match else 1
                action = ActionResponse(
                    name="addToCart",
                    args={"productId": products[0]["id"], "quantity": quantity},
                )

    # 4. Construct prompt context injected with tools/RAG facts and attached files
    full_prompt = f"{SYSTEM_PROMPT}\n{session_context}\n[DATABASE CONTEXT]\n{context}{file_context}\n\nPlease formulate a natural, helpful reply to the user's prompt based on the context."
    
    # 5. Call Ollama Service
    try:
        reply_text = await ollama_service.call_chat(full_prompt, history_data, message)
    except OllamaModelMissing as e:
        logger.error("Configured Ollama model is missing: %s", e)
        raise HTTPException(status_code=503, detail=str(e)) from e
    except OllamaUnavailable as e:
        logger.error("Ollama is unavailable: %s", e)
        raise HTTPException(status_code=503, detail=str(e)) from e
        
    return ChatResponse(reply=reply_text, action=action)


