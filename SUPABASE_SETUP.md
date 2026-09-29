# Farm2U — Supabase Setup

## 1. Run database schema

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project **lyfeejdjniehlwsophhu**
2. Go to **SQL Editor** → **New query**
3. Paste and run the full script: [`supabase/schema.sql`](supabase/schema.sql)

This creates: `profiles`, `farmers`, `customers`, `restaurants`, `delivery_partners`, `products`, `orders`, `order_items`, `payments`, `deliveries`, `reviews`, `subscriptions`, RLS policies, and the `place_order()` function (auto stock update).

## 2. Enable Auth providers

In **Authentication → Providers**:

| Provider | Action |
|----------|--------|
| Email | Enable; **for local dev, turn OFF “Confirm email”** so login works immediately after register |
| Phone | Enable for OTP SMS (configure Twilio/MessageBird) |
| Google / GitHub | Enable for social login; set redirect URL |

**Redirect URL for OAuth:** `https://localhost:7236` and `http://localhost:5185`

## 3. Create storage bucket

1. **Storage** → **New bucket**
2. Name: `product-images`
3. Public bucket: **Yes** (or use signed URLs in production)
4. Add policy: authenticated users can upload to `{user_id}/*`

## 4. App configuration

Settings are in `appsettings.json` under `Supabase`:

```json
{
  "Supabase": {
    "Url": "https://lyfeejdjniehlwsophhu.supabase.co",
    "AnonKey": "your-anon-key",
    "StorageBucket": "product-images"
  }
}
```

For local dev, put the anon key in `appsettings.Development.json` (this file is gitignored).

**Security:** You shared the anon key in chat. For production, rotate keys in Supabase → Settings → API and use [User Secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets).

## 5. Example flows (implemented in app)

### Farmer adds product
- Register as **Farmer** → Login → **Farmer → Add Product**
- Saves to `products` table in PostgreSQL (via Supabase REST)

### Customer places order
- Register as **Customer** → Login → **Browse** → enter quantity → **Place Order**
- Calls `place_order(product_id, quantity)` RPC
- Creates `orders`, `order_items`, `payments` and reduces `stock_quantity`

### OTP login
- **Auth → Login** → **Login with Email OTP**
- Requires Email OTP enabled in Supabase Auth

## 6. REST API reference

Base URL: `https://lyfeejdjniehlwsophhu.supabase.co/rest/v1/`

Headers:
```
apikey: <anon-key>
Authorization: Bearer <user-jwt-after-login>
```

## 7. Role-based access

| Role | Policy name | Pages |
|------|-------------|-------|
| farmer | `Farmer` | Add Product, Farmer Dashboard |
| customer | `Customer` | Browse, place orders |
| restaurant | `Restaurant` | Bulk Order |
| delivery | `Delivery` | Delivery Dashboard |
| admin | `Admin` | Admin Dashboard |

Roles are stored in `profiles.role` and mirrored to ASP.NET cookie claims after login.
