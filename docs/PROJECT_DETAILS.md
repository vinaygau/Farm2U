# Farm Fresh Direct (Farm2U) — Project Details & Architecture

This document provides a comprehensive overview of the **Farm Fresh Direct (Farm2U)** platform, a full-stack agritech marketplace connecting local farmers directly with retail customers and B2B businesses (restaurants, hotels, etc.).

---

## 🛠️ Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | React, TypeScript, Vite, Tailwind/CSS | Fully responsive single page application (SPA) in `frontend/` (Vite), local storage cart, and SVG trendlines. |
| **Backend** | .NET 9 / ASP.NET Core (Razor Pages & Web API) | C# services for authentication, order processing, Supabase integration and Razor Pages UI. |
| **Database** | Supabase (PostgreSQL) | Hosted PostgreSQL with Row Level Security (RLS) and stored RPCs (see `supabase/schema.sql`). |
| **Integrations** | Leaflet.js, SVG Charting, LocalStorage | Custom live ticker, local storage cart, SVG sparklines, Leaflet map support. |

---

## 📂 Project Structure

```
Farm2U/                          # Project Root
├── index.html                   # Home Page (New Red Theme Design)
├── marketplace.html             # Customer B2C Shopping Marketplace
├── mandi.html                   # Live Mandi Price Index Page
├── farmer-dashboard.html         # Farmer Portal (My Products, Orders, AI Tools)
├── b2b-portal.html              # B2B Bulk Purchasing & Contracts Page
├── css/                         # Custom CSS Stylesheets
│   ├── main.css                 # Core CSS design system and variables
│   ├── landing.css              # Landing page styling
│   ├── marketplace.css          # Marketplace grid & filters
│   └── dashboard.css            # Sidebar layout and dashboard grids
├── images/                      # Generated product asset images
│   ├── onions.jpg               # Fresh Red Onions image
│   ├── eggs.jpg                 # Farm Brown Eggs image
│   ├── strawberries.jpg         # Premium Strawberries image
│   ├── tomatoes.jpg             # Sun-Ripened Tomatoes image
│   ├── milk.jpg                 # Fresh Farm Milk image
│   └── mangoes.jpg              # Alphonso Mangoes image
├── supabase/
│   └── schema.sql               # Supabase PostgreSQL tables & trigger schema
└── Farm2U/                      # .NET Core 8 Backend Project
    ├── Controllers/             # API Endpoints (Auth, Products, Orders, etc.)
    ├── Models/                  # Domain Models (User, Product, Order, etc.)
    ├── Services/                # Business Logic (Auth, Payouts, Supabase client)
    ├── Pages/                   # Backend-rendered Razor views
    ├── appsettings.json         # Backend Configurations (Supabase URL, AnonKey)
    └── Program.cs               # WebApplication config & middleware
```

---

## 🖥️ Core Frontend Pages

### 1. 🏠 Home Page (`index.html`)
The entry point featuring the new design requested from the reference mockup:
*   **Hero Section**: Bold red gradient banner, tagline, and dual search bars (Location picker + Product keyword search).
*   **Category Navigator**: Horizontal scrolling category pill selector (Vegetables, Fruits, Dairy, Pantry, Bakery, Herbs, etc.).
*   **Trending Near You Section**: Real-time listing of local farm produce containing fresh badges, wishlist hearts, ratings, and one-tap checkout add-to-cart buttons.
*   **Fresh Picks**: Dynamic grid of popular items.
*   **Local Storage Cart System**: Built-in side-drawer shopping cart displaying selected items, quantities, and subtotal calculation stored natively in the browser's `localStorage`.
*   **Stats Strip**: Active scroll-observed target counting animation demonstrating registered farmers, active products, and delivery metrics.

### 2. 🥦 Live Mandi Price Index (`mandi.html`)
A transparent marketplace price indexing page:
*   **Hero Dashboard**: Displays live stats like the overall daily trend index (e.g. -0.9% average drop) across cities.
*   **Interactive City Chips**: Switch wholesale indices between **8 Indian cities** (Local area, Delhi, Local area, Local area, Hyderabad, Chennai, Kolkata, Ahmedabad).
*   **Live Price Engine**: Prices automatically undergo simulated market changes every **5 seconds** with row color flashing (green for upward movement, red for downward movement).
*   **SVG Sparklines**: Auto-calculating trendlines drawn dynamically as inline vector SVGs reflecting the last 12 price points.
*   **Wholesale Price Sorting**: Interactive buttons sorting products alphabetically, by price (high to low), or by price shift percentage.
*   **Bulk Quote Modal**: Dynamic pop-up calculating quantity estimate costs (including automatic bulk tier discount: 5% at 100kg, 8% at 200kg, 12% at 500kg).

### 3. 🛒 Marketplace Shop (`marketplace.html`)
The B2C store layout:
*   **Search**: Fast local search bar filtering through produce catalog.
*   **Quick Filter Chips**: Organic Only, Within 10km, Same-Day Delivery, Top Rated.
*   **Filter Sidebar**: Accordion-style checkboxes for Categories, Price Ranges, Star Ratings, and Farmer locations.

### 4. 🧑‍🌾 Farmer Portal (`farmer-dashboard.html`)
Integrated control panel for registered producers:
*   **Overview Panel**: High-level sales metrics, overall orders, total revenue, and rating charts.
*   **Product Listings**: Grid layout displaying stock, availability status, unit type, and dynamic pricing management.
*   **AI Crop Recommendations**: Custom advice based on region, weather patterns, and crop yields.

### 5. 🏢 B2B Business Portal (`b2b-portal.html`)
Wholesale dashboard for restaurants, hotels, and retail stores:
*   Configure scheduled recurring subscription orders.
*   Procure direct contract proposals directly from local farmers.

---

## 🗄️ Database Architecture (PostgreSQL / Supabase)

The tables defined in `supabase/schema.sql` model all parts of the direct-to-consumer agri-marketplace:

```
[profiles]
   ├── [farmers] ── [products]
   ├── [customers] ── [orders] ── [order_items]
   └── [delivery_partners] ── [deliveries]
```

### Table Breakdown
1.  **`profiles`**: Maps UUID credentials from Supabase Auth containing roles (`customer`, `farmer`, `restaurant`, `delivery`, `admin`) and registration status flags.
2.  **`farmers`**: Extended info for registered farms including verification checks, geo-coordinates (latitude/longitude), and average feedback ratings.
3.  **`customers`**: Customer metrics tracker tracking lifecycle expenditures.
4.  **`products`**: Farm stock catalog (name, category, price, unit type, harvest/expiry data, organic status, image arrays).
5.  **`orders` & `order_items`**: Atomic transactional schema linking purchases back to relevant farmers and buyers.
6.  **`payments`**: Transaction ledger tracking payment status (UPI, card, COD).
7.  **`deliveries`**: Maps orders with delivery riders, tracking status timestamps (pickup location, destination address, and timestamps).
8.  **`reviews`**: Moderated rating system for products and farmers.

---

## 🚀 How to Run the Project

### 1. Frontend (development)
The modern React + Vite frontend lives in the `frontend/` folder. To run it locally:

```powershell
cd frontend
# install dependencies (Node.js 18+ recommended)
npm install
# start dev server
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). The frontend talks to the backend API (configure API URL in `frontend` environment files if needed).

### 2. Backend (.NET 9)
The backend is an ASP.NET Core app in the `Farm2U/` folder and targets .NET 9 (see `bin/Debug/net9.0`).

1. Add Supabase settings in `Farm2U/appsettings.Development.json` (gitignored) or use user-secrets:

```json
{
    "Supabase": {
        "Url": "https://lyfeejdjniehlwsophhu.supabase.co",
        "AnonKey": "your-anon-key-here",
        "StorageBucket": "product-images"
    }
}
```

2. Run the backend:

```powershell
cd Farm2U
dotnet restore
dotnet run
```

The backend will start on the configured URLs (HTTPS/HTTP). By default ASP.NET may expose ports like `https://localhost:7236` or `http://localhost:5185` (check `launchSettings.json`).

### 3. Database / Supabase
- Create the Supabase project and run `supabase/schema.sql` (see `supabase/`).
- Configure Auth providers and storage buckets as described in `SUPABASE_SETUP.md`.

### 4. Notes & Environment
- Use `appsettings.Development.json` or ASP.NET user-secrets for sensitive keys (do not commit anon/service keys).
- Frontend environment variables for API base URL can be set in `frontend/.env` or Vite config.
- If you prefer running the static legacy pages in the repository root, open `index.html` directly, but the full app requires backend + Supabase.
