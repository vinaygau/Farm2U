from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Literal
from uuid import UUID, uuid4

class ChatTurn(BaseModel):
    role: Literal["user", "assistant"] = Field(..., description="Speaker role in the conversation")
    content: str = Field(..., description="Plain text for this conversation turn", max_length=10000)

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000, description="The user's latest message")
    history: List[ChatTurn] = Field(default_factory=list, description="Earlier user and assistant turns")
    conversation_id: Optional[str] = Field(None, description="Optional caller-managed conversation identifier")
    context: Optional[Dict[str, Any]] = Field(None, description="Optional Farm2U context such as current page, product, or cart")

class ActionResponse(BaseModel):
    name: str = Field(..., description="Client action name, for example addToCart")
    args: Dict[str, Any] = Field(default_factory=dict, description="Arguments for the client action")

class ChatResponse(BaseModel):
    reply: str = Field(..., description="Assistant response text")
    action: Optional[ActionResponse] = Field(None, description="Optional action the client may choose to handle")
    store_url: Optional[str] = Field(None, description="Farm2U storefront URL for opening the app from an external chat")

class CartLineItem(BaseModel):
    product_id: int = Field(..., gt=0, description="Farm2U product ID returned by chat or product search")
    quantity: int = Field(..., ge=1, le=100, description="Number of product units")

class CartQuoteRequest(BaseModel):
    items: List[CartLineItem] = Field(..., min_items=1, max_items=50)

class OrderCreateRequest(BaseModel):
    delivery_address: str = Field(..., min_length=8, max_length=500)
    payment_method: Literal["cash_on_delivery"] = "cash_on_delivery"
    confirm_order: bool = Field(False, description="Must be true after the customer explicitly confirms the quoted basket")
    idempotency_key: UUID = Field(default_factory=uuid4, description="Reuse this UUID when retrying the same confirmed order")

