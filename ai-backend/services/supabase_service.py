from database.supabase import supabase_client
from utils.logger import get_logger
from typing import List, Dict, Any, Optional

logger = get_logger("services.supabase_service")

# ── MOCK DATABASE STATE (FALLBACK PROVIDER) ──────────────────
MOCK_PRODUCTS = [
  {"id": 1, "name": "Fresh Red Onions", "category": "vegetables", "price": 45, "unit": "kg", "farmer": "Local Produce Farm", "organic": True, "rating": 4.8},
  {"id": 2, "name": "Organic Tomatoes", "category": "vegetables", "price": 55, "unit": "kg", "farmer": "Produce Farm", "organic": True, "rating": 4.6},
  {"id": 3, "name": "Premium Strawberries", "category": "fruits", "price": 120, "unit": "250g", "farmer": "Orchard Farm", "organic": False, "rating": 4.9},
  {"id": 4, "name": "Farm Fresh Milk", "category": "dairy", "price": 60, "unit": "litre", "farmer": "Dairy Farm", "organic": True, "rating": 4.7},
  {"id": 5, "name": "Organic Mangoes", "category": "fruits", "price": 180, "unit": "kg", "farmer": "Orchard Farm", "organic": True, "rating": 4.9},
  {"id": 6, "name": "Farm Brown Eggs", "category": "dairy", "price": 89, "unit": "dozen", "farmer": "Poultry Farm", "organic": False, "rating": 4.5}
]

MOCK_FARMS = [
  {"id": 1, "name": "Local Produce Farm", "location": "Local area", "organic": True, "rating": 4.8, "specialty": "Red Onions"},
  {"id": 2, "name": "Orchard Farm", "location": "Local area", "organic": False, "rating": 4.9, "specialty": "Strawberries & Mangoes"},
  {"id": 3, "name": "Dairy Farm", "location": "Local area", "organic": True, "rating": 4.7, "specialty": "Gir Cow Milk & Ghee"},
  {"id": 4, "name": "Produce Farm", "location": "Local area", "organic": True, "rating": 4.6, "specialty": "Tomatoes & Exotic Herbs"},
  {"id": 5, "name": "Poultry Farm", "location": "Local area, MH", "organic": False, "rating": 4.5, "specialty": "Brown Eggs"}
]

MOCK_ORDERS = {}

MOCK_MANDI = {
  "Local area": {"Onion": 32, "Tomato": 40, "Potato": 25, "Garlic": 120},
  "Local area": {"Onion": 28, "Tomato": 35, "Potato": 22, "Garlic": 110},
  "Local area": {"Onion": 35, "Tomato": 45, "Potato": 28, "Garlic": 130}
}

class SupabaseService:
    
    def search_products(self, category: Optional[str] = None, query: Optional[str] = None, max_price: Optional[float] = None) -> List[Dict[str, Any]]:
        logger.info(f"Querying products (category={category}, query={query}, max_price={max_price})")
        if supabase_client:
            try:
                db_query = supabase_client.table("products").select("*")
                if category:
                    db_query = db_query.eq("category", category)
                if query:
                    db_query = db_query.ilike("name", f"%{query}%")
                if max_price:
                    db_query = db_query.lte("price", max_price)
                res = db_query.execute()
                return res.data
            except Exception as e:
                logger.error(f"Supabase products search error: {e}. Falling back to mock database...")
        
        # Local fallback execution
        results = MOCK_PRODUCTS
        if category:
            results = [p for p in results if p["category"].lower() == category.lower()]
        if query:
            results = [p for p in results if query.lower() in p["name"].lower() or query.lower() in p["farmer"].lower()]
        if max_price:
            results = [p for p in results if p["price"] <= max_price]
        return results

    def get_product_by_id(self, product_id: int) -> Optional[Dict[str, Any]]:
        if supabase_client:
            try:
                res = supabase_client.table("products").select("*").eq("id", product_id).execute()
                if res.data:
                    return res.data[0]
            except Exception as e:
                logger.error(f"Supabase product get error: {e}")
        
        return next((p for p in MOCK_PRODUCTS if p["id"] == product_id), None)

    def search_farms(self, query: Optional[str] = None) -> List[Dict[str, Any]]:
        logger.info(f"Querying farms (query={query})")
        if supabase_client:
            try:
                db_query = supabase_client.table("farms").select("*")
                if query:
                    db_query = db_query.ilike("name", f"%{query}%")
                res = db_query.execute()
                return res.data
            except Exception as e:
                logger.error(f"Supabase farms search error: {e}. Falling back to mock database...")
                
        results = MOCK_FARMS
        if query:
            results = [f for f in results if query.lower() in f["name"].lower() or query.lower() in f["specialty"].lower()]
        return results

    def get_order(self, order_id: str) -> Optional[Dict[str, Any]]:
        logger.info(f"Querying order (order_id={order_id})")
        if supabase_client:
            try:
                res = supabase_client.table("orders").select("*").eq("id", order_id).execute()
                if res.data:
                    return res.data[0]
            except Exception as e:
                logger.error(f"Supabase order track error: {e}. Falling back to mock...")
                
        return MOCK_ORDERS.get(order_id)

    def cancel_order(self, order_id: str) -> Dict[str, Any]:
        logger.info(f"Querying cancellation for order (order_id={order_id})")
        if supabase_client:
            try:
                # Update status inside Supabase
                res = supabase_client.table("orders").update({"status": "Cancelled"}).eq("id", order_id).execute()
                if res.data:
                    return {"status": "success", "order": res.data[0]}
            except Exception as e:
                logger.error(f"Supabase cancellation error: {e}")
                
        if order_id in MOCK_ORDERS:
            order = MOCK_ORDERS[order_id]
            if order["status"] in ["Shipped", "Delivered"]:
                return {"status": "error", "message": f"Cannot cancel order because it is already {order['status']}."}
            order["status"] = "Cancelled"
            return {"status": "success", "order": order}
        return {"status": "error", "message": "Order not found."}

    def get_mandi_prices(self, city: str, vegetable: Optional[str] = None) -> Dict[str, Any]:
        logger.info(f"Querying mandi prices (city={city}, vegetable={vegetable})")
        if city not in MOCK_MANDI:
            # Capitalize to match keys
            city = city.capitalize()
            
        city_data = MOCK_MANDI.get(city, MOCK_MANDI.get("Local area"))
        if vegetable:
            veg_price = city_data.get(vegetable.capitalize(), city_data.get(vegetable))
            if veg_price:
                return {vegetable: veg_price}
        return city_data

supabase_service = SupabaseService()
