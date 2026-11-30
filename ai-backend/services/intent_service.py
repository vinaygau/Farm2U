import re
from utils.logger import get_logger

logger = get_logger("services.intent_service")

class IntentService:
    def classify_intent(self, message: str) -> str:
        msg = message.lower().strip()
        logger.info(f"Classifying intent for message: '{msg}'")

        # 1. Order tracking
        if re.search(r"\b(track|status|where is|order #|order\s*\d+)\b", msg):
            return "Order Tracking"

        # 2. Order cancellation
        if re.search(r"\b(cancel|delete|stop)\b", msg) and "order" in msg:
            return "Order Cancellation"

        # 3. Mandi prices
        if re.search(r"\b(mandi|wholesale|rate|market price|price of)\b", msg):
            return "Mandi Prices"

        # 4. Farmer support
        if re.search(r"\b(become seller|join as farmer|farmer dashboard|upload crop|sell produce)\b", msg):
            return "Farmer Support"

        # 5. Weather
        if re.search(r"\b(weather|rain|temperature|forecast|climate)\b", msg):
            return "Weather"

        # 6. Customer support FAQs
        if re.search(r"\b(delivery|shipping|payment|upi|cod|refund|return policy|support email)\b", msg):
            return "Customer Support"

        # 7. Recommendations
        if re.search(r"\b(recommend|suggest|ingredients for|what should i buy|breakfast|recipe)\b", msg):
            return "Product Recommendation"

        # 8. Product Search
        if re.search(r"\b(show|find|search|organic|vegetable|fruit|milk|egg|tomato|onion|strawberry|mango|potato)\b", msg):
            return "Product Search"

        return "General Conversation"

intent_service = IntentService()
