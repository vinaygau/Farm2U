# Farm2U API for Eternal Chat

Farm2U exposes a versioned JSON API from its FastAPI backend. Eternal Chat can call it from a server or from a browser frontend.

## Base URL

When both apps run on the same computer, start Farm2U's backend and use:

~~~text
http://127.0.0.1:8000
~~~

The API reference is available at `http://127.0.0.1:8000/docs`; OpenAPI JSON is at `http://127.0.0.1:8000/openapi.json`.

`localhost` only works from the same computer that runs Farm2U. If Eternal Chat runs on another computer or in a hosted service, set up a reachable deployment or bind Farm2U to a trusted network interface and use that machine's address. Do not expose Ollama's port 11434 directly.

## Farm2U information and browsing

The API exposes the catalog and public farm information so Eternal Chat can answer questions and show results:

- `GET /api/v1/about` — Farm2U name, mission, and storefront link.
- `GET /api/v1/categories` — categories in the catalog.
- `GET /api/v1/products?query=tomato&category=vegetables&max_price=100&limit=10` — search/filter products.
- `GET /api/v1/products/{product_id}` — product description, price, unit, stock, rating, images, and farm.
- `GET /api/v1/recommendations?category=vegetables&limit=5` — top-rated available items in a category.
- `GET /api/v1/farms?query=orchard&limit=20` — public farm directory.
- `GET /api/v1/farms/{farm_id}` — farm details and its products.
- `GET /api/v1/faqs?query=delivery` — public FAQs and policies; omit `query` to return all.
- `GET /api/v1/mandi-prices?city=Local area&vegetable=tomato` — mandi prices for Local area, Local area, or Local area.
- `GET /api/v1/store-link` — the URL Eternal Chat can render as an “Open Farm2U Store” link.

The chat response also includes `store_url`, so Eternal Chat can display a clickable storefront link beside the assistant reply. Set `FRONTEND_URL` in `ai-backend/.env` to the address the Eternal Chat user can actually reach. The default `http://localhost:5199` works only on the same computer.
## JSON chat

`POST /api/v1/chat`

Headers:

~~~http
Content-Type: application/json
X-API-Key: <your key, when configured>
~~~

Request:

~~~json
{
  "message": "Suggest a fresh vegetable for dinner.",
  "history": [
    { "role": "user", "content": "I want to cook something quick." },
    { "role": "assistant", "content": "What ingredients do you have?" }
  ],
  "conversation_id": "eternal-session-42",
  "context": {
    "activeTab": "products",
    "viewingProduct": {
      "name": "Organic Spinach",
      "price": 35,
      "unit": "bunch",
      "farmer": "Green Valley Farm"
    }
  }
}
~~~

`history`, `conversation_id`, and `context` are optional. History roles must be `user` or `assistant`. `conversation_id` is echoed nowhere and is intended for Eternal Chat to manage its own sessions. Farm2U uses `context` to ground replies in the current product, farm, cart, or page.

Response:

~~~json
{
  "reply": "Organic spinach is a fresh option for dinner. You could sauté it with garlic and serve it with rice.",
  "action": null,
  "store_url": "http://localhost:5199"
}
~~~

`action` may contain a Farm2U client action, such as `addToCart`. Eternal Chat should only execute actions it explicitly supports and should ask its user before a purchase or other consequential change.

### JavaScript example

Use this from Eternal Chat's server-side code. A browser-only integration must not contain the API key; proxy the request through Eternal Chat's backend.

~~~js
const response = await fetch("http://127.0.0.1:8000/api/v1/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(process.env.FARM2U_API_KEY
      ? { "X-API-Key": process.env.FARM2U_API_KEY }
      : {})
  },
  body: JSON.stringify({
    message: "Suggest a fresh vegetable for dinner.",
    history: [],
    conversation_id: "eternal-session-42"
  })
});

if (!response.ok) throw new Error(`Farm2U API returned ${response.status}`);
const { reply, action } = await response.json();
~~~

## Add to basket and place an order

The chat response can include `action: { "name": "addToCart", "args": { "productId": 2, "quantity": 2 } }` for a request such as “order 2 tomatoes.” Eternal Chat should call `POST /api/v1/cart/items` with that product ID and quantity. This API basket is stored server-side per authenticated Farm2U customer and returns server-verified prices and totals.

Cart endpoints require both `X-API-Key` (when configured) and `Authorization: Bearer <Farm2U access token>`:

- `GET /api/v1/cart` — view the signed-in customer's API basket and current quote.
- `POST /api/v1/cart/quote` — price-check a proposed list of product IDs and quantities.
- `POST /api/v1/cart/items` — add/merge `{ "product_id": 2, "quantity": 2 }` into the basket.
- `DELETE /api/v1/cart/items/{product_id}` — remove one product.
- `DELETE /api/v1/cart` — clear the basket.
- `POST /api/v1/orders` — place the current basket as cash on delivery after confirmation.
- `GET /api/v1/orders/{order_id}` — retrieve one of that customer's orders.

Example add-to-basket request:

~~~http
POST /api/v1/cart/items
Authorization: Bearer <Farm2U access token>
X-API-Key: <server API key, if configured>
Content-Type: application/json

{"product_id": 2, "quantity": 2}
~~~

The order endpoint requires an explicit confirmation and delivery address. Eternal Chat should first show `GET /api/v1/cart` and ask the user to confirm; only then send. Generate one UUID for the confirmation and reuse it if the request times out:

~~~json
{
  "delivery_address": "Your delivery area",
  "payment_method": "cash_on_delivery",
  "confirm_order": true,
  "idempotency_key": "9f7e1c8a-4f52-4b86-9187-41a3e89ea102"
}
~~~

Online payment is not connected to this API; checkout currently supports cash on delivery. A successful checkout writes one pending order per farm, decrements inventory, and empties the external cart. Products and prices are read from Supabase, so mock catalog products cannot be ordered.

Before using cart and order routes, apply `supabase/migrations/20261130_external_orders.sql` in the Supabase SQL Editor after the base schema. Configure the backend `SUPABASE_URL` and server-only service-role `SUPABASE_KEY`, then restart the API. Customers must sign in to Farm2U; Eternal Chat must pass that customer's Farm2U access token. Keep both the service-role key and `FARM2U_API_KEY` on Eternal Chat's server, never in its browser bundle.
## Voice assistant

`POST /api/v1/voice` accepts the same JSON request shape and returns a short speech-friendly reply:

~~~json
{
  "message": "What is fresh today?",
  "context": { "activeTab": "home" }
}
~~~

Response includes `status`, `processed_command`, and `reply`.

For audio input/output, use the existing routes:

- `POST /speech-to-text` — `multipart/form-data`, fields `file` and optional `language`; returns a transcription.
- `POST /text-to-speech` — `multipart/form-data`, fields `text` and optional `language`; returns WAV audio.

An Eternal Chat voice flow can transcribe audio, send the transcription to `/api/v1/voice` or `/api/v1/chat`, then synthesize the reply. Speech recognition loads the configured Faster Whisper model on first use and may take longer on its first request.

## API key

For local development, `FARM2U_API_KEY` may be left empty. To protect the versioned chat, voice, cart, and order routes, set a long random key in `ai-backend/.env`:

~~~env
FARM2U_API_KEY=replace-with-a-long-random-secret
~~~

Restart the backend after changing `.env`. Send the same value in the `X-API-Key` header. Never put this key in a public browser bundle. If Eternal Chat is a browser-only app, call Farm2U through Eternal Chat's own server so the key stays server-side.

## Browser CORS

If Eternal Chat calls Farm2U directly from a browser, add its exact origin to `FRONTEND_ORIGINS` in `ai-backend/.env`, comma-separated, for example:

~~~env
FRONTEND_ORIGINS=http://localhost:5177,http://127.0.0.1:5177,http://localhost:5199,http://127.0.0.1:5199
~~~

Restart the backend after changing CORS origins. Browser CORS does not apply to server-to-server requests.

## Start and configure the backend

From the project root, run `ai-backend/start_backend.bat`. By default it binds to `127.0.0.1:8000`. If the backend is already running, stop that process and restart it so it loads the new `/api/v1` routes; the server does not hot-reload. To allow another trusted device on the same LAN, configure `HOST=0.0.0.0` and `PORT=8000`, allow the port only on the private network firewall, and call `http://<Farm2U-computer-LAN-IP>:8000`. Use the API key in that case. For internet access, deploy behind HTTPS and an authenticated reverse proxy rather than exposing the development server.

The backend also requires Ollama to be running with the model named by `OLLAMA_MODEL` installed. Check `GET /api/v1/health` for API availability and `GET /health/ai` for Ollama/model readiness.










