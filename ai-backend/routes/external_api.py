from collections import defaultdict
from decimal import Decimal
from fastapi import APIRouter, Depends, Header, HTTPException
from typing import Optional
import hmac
import json

from config import config
from database.supabase import supabase_client
from models.schemas import CartLineItem, CartQuoteRequest, ChatRequest, ChatResponse, OrderCreateRequest
from routes import chat as chat_routes
from routes import voice as voice_routes
from services.supabase_service import supabase_service
from utils.logger import get_logger

logger = get_logger("routes.external_api")
router = APIRouter(prefix="/api/v1", tags=["external API"])


def require_api_key(x_api_key: Optional[str] = Header(default=None, alias="X-API-Key")) -> None:
    expected = config.FARM2U_API_KEY
    if expected and (not x_api_key or not hmac.compare_digest(x_api_key, expected)):
        raise HTTPException(status_code=401, detail="A valid X-API-Key header is required.")


def require_farm2u_customer(authorization: Optional[str] = Header(default=None)) -> str:
    if not supabase_client:
        raise HTTPException(status_code=503, detail="Farm2U order storage is not configured.")
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="A Farm2U customer access token is required.")
    token = authorization[7:].strip()
    try:
        auth_result = supabase_client.auth.get_user(token)
        user = getattr(auth_result, "user", None)
        if not user:
            raise ValueError("No authenticated user")
        profile_result = (
            supabase_client.table("profiles")
            .select("id,role,status")
            .eq("id", str(user.id))
            .maybe_single()
            .execute()
        )
        profile = profile_result.data
        if not profile or profile.get("status") != "active" or profile.get("role") not in {"customer", "restaurant"}:
            raise HTTPException(status_code=403, detail="An active Farm2U customer account is required to order.")
        return str(user.id)
    except HTTPException:
        raise
    except Exception as exc:
        logger.info("Farm2U customer token was rejected: %s", exc)
        raise HTTPException(status_code=401, detail="The Farm2U customer access token is invalid or expired.") from exc


def _build_cart_quote(request: CartQuoteRequest, require_database: bool = False) -> dict:
    quantities = defaultdict(int)
    for item in request.items:
        quantities[item.product_id] += item.quantity

    products = []
    farm_groups = {}
    subtotal = Decimal("0")
    for product_id, quantity in quantities.items():
        if require_database:
            if not supabase_client:
                raise HTTPException(status_code=503, detail="Farm2U order storage is not configured.")
            try:
                product_result = supabase_client.table("products").select("*,farmers(farm_name)").eq("id", product_id).maybe_single().execute()
                product = product_result.data
            except Exception as exc:
                logger.exception("Farm2U product lookup failed during order quote")
                raise HTTPException(status_code=503, detail="Farm2U product catalog is unavailable.") from exc
        else:
            product = supabase_service.get_product_by_id(product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Farm2U product {product_id} was not found.")
        if product.get("status") and str(product["status"]).lower() != "active":
            raise HTTPException(status_code=409, detail=f"{product.get('name', 'This product')} is not available.")
        minimum = int(product.get("minimum_order_quantity") or 1)
        if quantity < minimum:
            raise HTTPException(status_code=422, detail=f"{product.get('name')} requires a minimum quantity of {minimum}.")
        stock = product.get("stock_quantity")
        if stock is not None and quantity > int(stock):
            raise HTTPException(status_code=409, detail=f"Only {stock} unit(s) of {product.get('name')} are available.")

        price = Decimal(str(product.get("price", 0)))
        if price <= 0:
            raise HTTPException(status_code=409, detail=f"{product.get('name')} has no valid price.")
        line_total = price * quantity
        farm_record = product.get("farmers") or {}
        if isinstance(farm_record, list):
            farm_record = farm_record[0] if farm_record else {}
        seller = product.get("farm_name") or product.get("farmer") or product.get("seller") or (farm_record.get("farm_name") if isinstance(farm_record, dict) else None) or "Farm2U grower"
        group_id = str(product.get("farmer_id") or seller)
        group = farm_groups.setdefault(group_id, {"farmer": seller, "subtotal": Decimal("0")})
        group["subtotal"] += line_total
        subtotal += line_total
        products.append({
            "product_id": product_id,
            "name": product.get("name", "Farm product"),
            "quantity": quantity,
            "unit": product.get("unit_type") or product.get("unit") or "unit",
            "unit_price": float(price),
            "line_total": float(line_total),
            "farmer": seller,
        })

    farms = []
    delivery_fee = Decimal("0")
    for group in farm_groups.values():
        fee = Decimal("0") if group["subtotal"] >= Decimal("499") else Decimal("40")
        delivery_fee += fee
        farms.append({"farmer": group["farmer"], "subtotal": float(group["subtotal"]), "delivery_fee": float(fee), "total": float(group["subtotal"] + fee)})
    return {"items": products, "farms": farms, "subtotal": float(subtotal), "delivery_fee": float(delivery_fee), "total": float(subtotal + delivery_fee), "currency": "INR"}


def _read_customer_cart(customer_id: str) -> tuple[Optional[str], list[CartLineItem]]:
    if not supabase_client:
        raise HTTPException(status_code=503, detail="Farm2U order storage is not configured.")
    try:
        cart = (
            supabase_client.table("external_carts").select("id")
            .eq("customer_id", customer_id).eq("status", "open").maybe_single().execute().data
        )
        if not cart:
            return None, []
        rows = supabase_client.table("external_cart_items").select("product_id,quantity").eq("cart_id", cart["id"]).execute().data or []
        return str(cart["id"]), [CartLineItem(product_id=int(row["product_id"]), quantity=int(row["quantity"])) for row in rows]
    except Exception as exc:
        logger.exception("Farm2U cart lookup failed")
        raise HTTPException(status_code=503, detail="Farm2U cart storage is unavailable. Apply the external-order migration.") from exc


def _cart_response(customer_id: str) -> dict:
    cart_id, items = _read_customer_cart(customer_id)
    if not items:
        return {"cart_id": cart_id, "items": [], "farms": [], "subtotal": 0, "delivery_fee": 0, "total": 0, "currency": "INR"}
    return {"cart_id": cart_id, **_build_cart_quote(CartQuoteRequest(items=items), require_database=True)}



def _normalize_product(product: dict) -> dict:
    farm_record = product.get("farmers") or {}
    if isinstance(farm_record, list):
        farm_record = farm_record[0] if farm_record else {}
    farm_name = product.get("farm_name") or product.get("farmer") or (farm_record.get("farm_name") if isinstance(farm_record, dict) else None)
    farm_location = product.get("farm_location") or (farm_record.get("farm_location") if isinstance(farm_record, dict) else None)
    images = product.get("image_urls") or product.get("images") or []
    if isinstance(images, str):
        images = [images]
    return {
        "id": product.get("id"),
        "name": product.get("name", "Farm product"),
        "description": product.get("description"),
        "category": product.get("category", "other"),
        "price": float(product.get("price", 0)),
        "unit": product.get("unit_type") or product.get("unit") or "unit",
        "images": images,
        "organic": bool(product.get("organic", False)),
        "rating": float(product.get("rating") or 0),
        "status": product.get("status", "active"),
        "stock_quantity": product.get("stock_quantity"),
        "minimum_order_quantity": int(product.get("minimum_order_quantity") or 1),
        "farm": {
            "id": product.get("farmer_id"),
            "name": farm_name or "Farm2U grower",
            "location": farm_location,
        },
        "store_url": config.FRONTEND_URL,
    }


def _normalize_farm(farm: dict) -> dict:
    return {
        "id": farm.get("id"),
        "name": farm.get("farm_name") or farm.get("name") or "Farm2U grower",
        "location": farm.get("farm_location") or farm.get("location") or "Location not listed",
        "rating": float(farm.get("rating") or 0),
        "organic": farm.get("organic"),
        "specialty": farm.get("specialty") or "Local seasonal produce",
        "verification_status": farm.get("verification_status"),
        "total_orders": farm.get("total_orders"),
        "store_url": config.FRONTEND_URL,
    }


def _raw_product_search(query: Optional[str] = None, category: Optional[str] = None, max_price: Optional[float] = None, limit: int = 100) -> list[dict]:
    if not supabase_client:
        return supabase_service.search_products(category=category, query=query, max_price=max_price)[:limit]
    try:
        builder = supabase_client.table("products").select("*,farmers(farm_name,farm_location)")
        if category:
            builder = builder.eq("category", category)
        if query:
            builder = builder.ilike("name", f"%{query}%")
        if max_price is not None:
            builder = builder.lte("price", max_price)
        return builder.limit(limit).execute().data or []
    except Exception as exc:
        logger.exception("Farm2U product catalog search failed")
        raise HTTPException(status_code=503, detail="Farm2U product catalog is unavailable.") from exc


def _search_products(query: Optional[str], category: Optional[str], max_price: Optional[float], limit: int) -> list[dict]:
    rows = _raw_product_search(query, category, max_price, limit)
    normalized = [_normalize_product(row) for row in rows]
    if max_price is not None:
        normalized = [product for product in normalized if product["price"] <= max_price]
    return normalized[:limit]


@router.get("/store-link")
def store_link():
    return {"label": "Open Farm2U Store", "url": config.FRONTEND_URL}


@router.get("/about")
def about_farm2u():
    return {
        "name": "Farm2U",
        "tagline": "Fresh produce direct from local farms to your doorstep.",
        "mission": "Connect local farmers directly with customers for fresher produce and fairer prices.",
        "store_url": config.FRONTEND_URL,
    }


@router.get("/faqs")
def list_faqs(query: Optional[str] = None):
    from services.rag_service import FAQ_KB
    if not query:
        return {"faqs": FAQ_KB}
    matched = [item for item in FAQ_KB if any(word in query.lower() for word in item["keywords"])]
    return {"query": query, "faqs": matched}


@router.get("/mandi-prices")
def mandi_prices(city: str = "Local area", vegetable: Optional[str] = None):
    supported_cities = ("Local area", "Local area", "Local area")
    normalized_city = next((name for name in supported_cities if name.lower() == city.lower()), None)
    if not normalized_city:
        raise HTTPException(status_code=422, detail=f"City must be one of: {', '.join(supported_cities)}.")
    return {"city": normalized_city, "prices": supabase_service.get_mandi_prices(normalized_city, vegetable), "source": "demo_data"}

@router.get("/products")
def list_products(
    query: Optional[str] = None,
    category: Optional[str] = None,
    max_price: Optional[float] = None,
    limit: int = 20,
):
    limit = max(1, min(limit, 100))
    return {"products": _search_products(query, category, max_price, limit), "store_url": config.FRONTEND_URL, "source": "supabase" if supabase_client else "demo_catalog"}


@router.get("/products/{product_id}")
def get_product(product_id: int):
    if supabase_client:
        try:
            product = supabase_client.table("products").select("*,farmers(farm_name,farm_location)").eq("id", product_id).maybe_single().execute().data
        except Exception as exc:
            logger.exception("Farm2U product detail lookup failed")
            raise HTTPException(status_code=503, detail="Farm2U product catalog is unavailable.") from exc
    else:
        product = supabase_service.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Farm2U product not found.")
    return {**_normalize_product(product), "source": "supabase" if supabase_client else "demo_catalog"}


@router.get("/categories")
def list_categories():
    rows = _raw_product_search(limit=1000)
    categories = sorted({str(row.get("category", "other")).lower() for row in rows})
    return {"categories": categories, "source": "supabase" if supabase_client else "demo_catalog"}


@router.get("/recommendations")
def recommendations(category: str = "vegetables", limit: int = 5):
    products = _search_products(query=None, category=category, max_price=None, limit=100)
    available = [product for product in products if product.get("status") == "active" and (product.get("stock_quantity") is None or product["stock_quantity"] > 0)]
    ranked = sorted(available, key=lambda product: product.get("rating", 0), reverse=True)[:max(1, min(limit, 20))]
    return {
        "category": category,
        "suggestions": ranked,
        "message": f"Top-rated available {category} from Farm2U farms.",
        "store_url": config.FRONTEND_URL,
        "source": "supabase" if supabase_client else "demo_catalog",
    }


@router.get("/farms")
def list_farms(query: Optional[str] = None, limit: int = 50):
    limit = max(1, min(limit, 100))
    if supabase_client:
        try:
            builder = supabase_client.table("farmers").select("id,farm_name,farm_location,rating,verification_status,total_orders")
            if query:
                builder = builder.ilike("farm_name", f"%{query}%")
            rows = builder.limit(limit).execute().data or []
        except Exception as exc:
            logger.exception("Farm directory lookup failed")
            raise HTTPException(status_code=503, detail="Farm directory is unavailable.") from exc
    else:
        rows = supabase_service.search_farms(query)
    return {"farms": [_normalize_farm(row) for row in rows[:limit]], "store_url": config.FRONTEND_URL, "source": "supabase" if supabase_client else "demo_catalog"}


@router.get("/farms/{farm_id}")
def get_farm(farm_id: str):
    if supabase_client:
        try:
            farm = supabase_client.table("farmers").select("id,farm_name,farm_location,rating,verification_status,total_orders").eq("id", farm_id).maybe_single().execute().data
            if not farm:
                raise HTTPException(status_code=404, detail="Farm2U farm not found.")
            products = supabase_client.table("products").select("*,farmers(farm_name,farm_location)").eq("farmer_id", farm_id).execute().data or []
        except HTTPException:
            raise
        except Exception as exc:
            logger.exception("Farm details lookup failed")
            raise HTTPException(status_code=503, detail="Farm details are unavailable.") from exc
    else:
        try:
            farm = next((item for item in supabase_service.search_farms() if str(item.get("id")) == farm_id), None)
        except ValueError:
            farm = None
        if not farm:
            raise HTTPException(status_code=404, detail="Farm2U farm not found.")
        farm_name = farm.get("farm_name") or farm.get("name")
        products = [product for product in supabase_service.search_products() if str(product.get("farmer", "")).lower() == str(farm_name).lower()]
    return {**_normalize_farm(farm), "products": [_normalize_product(product) for product in products], "store_url": config.FRONTEND_URL, "source": "supabase" if supabase_client else "demo_catalog"}

@router.get("/health")
async def api_health():
    return {"status": "online", "api_version": "v1", "service": "Farm2U AI"}


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(require_api_key)])
async def api_chat(request: ChatRequest):
    history = json.dumps([turn.dict() for turn in request.history], ensure_ascii=False)
    session_context = json.dumps(request.context, ensure_ascii=False) if request.context else None
    response = await chat_routes.chat_endpoint(message=request.message, history=history, session_context_raw=session_context, file=None)
    response.store_url = config.FRONTEND_URL
    return response


@router.post("/voice", dependencies=[Depends(require_api_key)])
async def api_voice(request: ChatRequest):
    session_context = json.dumps(request.context, ensure_ascii=False) if request.context else None
    history = json.dumps([turn.dict() for turn in request.history], ensure_ascii=False)
    response = await voice_routes.voice_command(message=request.message, session_context_raw=session_context, history=history)
    response["store_url"] = config.FRONTEND_URL
    return response


@router.get("/cart", dependencies=[Depends(require_api_key)])
def get_cart(customer_id: str = Depends(require_farm2u_customer)):
    return _cart_response(customer_id)


@router.post("/cart/items", dependencies=[Depends(require_api_key)])
def add_cart_item(item: CartLineItem, customer_id: str = Depends(require_farm2u_customer)):
    try:
        supabase_client.rpc("add_external_cart_item", {
            "p_customer_id": customer_id,
            "p_product_id": item.product_id,
            "p_quantity": item.quantity,
        }).execute()
    except Exception as exc:
        logger.exception("Farm2U cart item addition failed")
        detail = str(exc).lower()
        if "stock" in detail or "minimum order" in detail or "unavailable" in detail:
            raise HTTPException(status_code=409, detail="Product availability changed. Refresh the product and basket.") from exc
        raise HTTPException(status_code=503, detail="Farm2U cart storage is unavailable. Apply the external-order migration.") from exc
    return _cart_response(customer_id)


@router.delete("/cart/items/{product_id}", dependencies=[Depends(require_api_key)])
def remove_cart_item(product_id: int, customer_id: str = Depends(require_farm2u_customer)):
    cart_id, _ = _read_customer_cart(customer_id)
    if cart_id:
        try:
            supabase_client.table("external_cart_items").delete().eq("cart_id", cart_id).eq("product_id", product_id).execute()
        except Exception as exc:
            logger.exception("Farm2U cart item removal failed")
            raise HTTPException(status_code=503, detail="Farm2U cart storage is unavailable.") from exc
    return _cart_response(customer_id)


@router.delete("/cart", dependencies=[Depends(require_api_key)])
def clear_cart(customer_id: str = Depends(require_farm2u_customer)):
    cart_id, _ = _read_customer_cart(customer_id)
    if cart_id:
        try:
            supabase_client.table("external_cart_items").delete().eq("cart_id", cart_id).execute()
        except Exception as exc:
            logger.exception("Farm2U cart clear failed")
            raise HTTPException(status_code=503, detail="Farm2U cart storage is unavailable.") from exc
    return _cart_response(customer_id)


@router.post("/cart/quote", dependencies=[Depends(require_api_key)])
def quote_cart(request: CartQuoteRequest):
    return _build_cart_quote(request)


@router.post("/orders", dependencies=[Depends(require_api_key)])
def create_order(request: OrderCreateRequest, customer_id: str = Depends(require_farm2u_customer)):
    if not request.confirm_order:
        raise HTTPException(status_code=409, detail="Show the current basket quote and set confirm_order=true only after the customer confirms.")
    cart_id, items = _read_customer_cart(customer_id)
    quote = _build_cart_quote(CartQuoteRequest(items=items), require_database=True) if cart_id and items else None
    try:
        result = supabase_client.rpc("place_external_order", {
            "p_customer_id": customer_id,
            "p_delivery_address": request.delivery_address.strip(),
            "p_idempotency_key": str(request.idempotency_key),
        }).execute()
        data = result.data
        if isinstance(data, list) and len(data) == 1:
            data = data[0]
        return {"status": "placed", "quote": quote, "order": data}
    except Exception as exc:
        logger.exception("Farm2U external order creation failed")
        detail = str(exc).lower()
        if "empty" in detail or "basket" in detail:
            raise HTTPException(status_code=409, detail="The Farm2U basket is empty.") from exc
        if "stock" in detail or "unavailable" in detail or "minimum order" in detail:
            raise HTTPException(status_code=409, detail="The cart changed or a product is unavailable. Request a fresh quote.") from exc
        raise HTTPException(status_code=503, detail="Order service is unavailable. Apply the external-order database migration and try again.") from exc

@router.get("/orders/{order_id}", dependencies=[Depends(require_api_key)])
def get_order(order_id: int, customer_id: str = Depends(require_farm2u_customer)):
    try:
        result = supabase_client.table("orders").select("*,order_items(*)").eq("id", order_id).eq("customer_id", customer_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Order not found.")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Farm2U order lookup failed")
        raise HTTPException(status_code=503, detail="Order lookup is unavailable.") from exc











