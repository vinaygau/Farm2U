from utils.logger import get_logger
from typing import List

logger = get_logger("services.rag_service")

# Static platform knowledge bases
FAQ_KB = [
    {
        "keywords": ["delivery", "shipping", "charges", "fees", "free"],
        "text": "Delivery Policy: Delivery is free for all orders above ₹499. For orders below ₹499, a flat shipping fee of ₹40 applies. Orders placed before 8 PM are harvested fresh and delivered by next morning (before 8 AM)."
    },
    {
        "keywords": ["payment", "upi", "card", "cod", "cash"],
        "text": "Payment Options: We support all UPI payments (Google Pay, PhonePe, Paytm), Credit/Debit Cards, Net Banking, and Cash on Delivery (COD)."
    },
    {
        "keywords": ["cancel", "refund", "return"],
        "text": "Cancellation and Refund Policy: Orders can be cancelled at any time before they leave the farm (status: Pending or Processing). Once in transit, cancellation is not possible. For stale or damaged items, request a refund with a photo upload within 4 hours of delivery."
    },
    {
        "keywords": ["farmer", "seller", "document", "join"],
        "text": "Farmer Onboarding: Farmers can list their crops, inspect telemetry, and request micro-finance on the Farmer tab. Documents required for signup: Aadhaar Card, Land ownership record (7/12 extract), and Bank account details."
    },
    {
        "keywords": ["b2b", "wholesale", "bulk", "business"],
        "text": "Business wholesale B2B details: Restaurants and retailers can get bulk quotes and participate in real-time mandi auctions on the Business tab."
    }
]

class RagService:
    def search_policies(self, message: str) -> str:
        msg = message.lower()
        matched_sections = []
        
        for item in FAQ_KB:
            if any(keyword in msg for keyword in item["keywords"]):
                matched_sections.append(item["text"])
                
        if not matched_sections:
            # Fallback default policy context
            return "Platform Policy: Direct connection between local farmers and consumers. Harvested fresh daily."
            
        logger.info(f"RAG search found {len(matched_sections)} matching sections.")
        return "\n".join(matched_sections)

rag_service = RagService()
