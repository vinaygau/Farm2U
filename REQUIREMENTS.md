# Farm2U Requirements

## 1. Product goal

Provide a web marketplace that helps customers discover local farms and produce, lets farmers present products and manage a seller workspace, and supports business procurement. An AI assistant can help users find information and interact with the service.

## 2. User roles

- Customer: browse farms and products, search/filter, manage a basket, and review order or delivery information.
- Farmer: present a farm and catalog, and access seller tools for products, inventory, analytics, earnings, payouts, and messages.
- Business buyer: explore wholesale procurement information and create a business account or order.
- Administrator/operator: configure and operate the platform and its connected services.

## 3. Functional requirements

### Marketplace

- Show farm and product listings with name, category, price/unit, location, availability, and relevant farm details.
- Allow customers to search and browse by category and location.
- Provide farm profiles and product details.
- Provide a basket with quantities and price summaries.
- Present checkout, delivery, and payment choices clearly.
- Show order status and delivery tracking information when available.

### Farmer tools

- Provide seller views for product/catalog and inventory management.
- Provide dashboards for sales, analytics, earnings, payouts, and reports.
- Support customer/farmer messaging where enabled.

### Business procurement

- Present bulk purchasing benefits and wholesale quote/order flows.
- Capture business onboarding information through the business portal.

### Mandi information

- Present mandi prices by market and commodity, with the market and freshness of the data made clear.
- Identify sample or static values as demonstrations until connected to a trusted live data source.

### AI assistance

- Provide an optional assistant interface in the frontend.
- The FastAPI service exposes chat, conversation, and voice routes.
- The service may use Ollama and Supabase; disclose unavailable integrations and return actionable errors.

## 4. Quality requirements

- The frontend must be responsive and usable on current desktop and mobile browsers.
- Forms and controls must have accessible labels, keyboard focus, and readable contrast.
- Validate user input in the UI and again at service boundaries.
- Never expose privileged credentials in browser code.
- Restrict CORS origins and apply authentication, authorization, rate limits, and input validation before production deployment.
- Keep UI state, persisted data, and displayed totals consistent.
- Provide clear loading, empty, success, and error states.
- Use environment variables for deployment-specific settings.

## 5. Technology and runtime requirements

- Frontend: React, TypeScript, Vite; Node.js 20.19+ or 22.12+ with npm.
- Data/auth: Supabase project and a frontend anon/publishable key for browser use.
- AI backend (optional): Python 3.10+, packages listed in ai-backend/requirements.txt, FastAPI/Uvicorn, and Ollama if a local model is used.
- Database: Supabase PostgreSQL schema under supabase/.
- Development: Git and a modern browser.

## 6. Environment variables

Frontend:

- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY

AI backend:

- HOST (default 127.0.0.1)
- PORT (default 8000)
- SUPABASE_URL
- SUPABASE_KEY
- OLLAMA_HOST (default http://localhost:11434)
- OLLAMA_MODEL (default qwen2.5:3b)

Use local .env files or environment variables and exclude them from version control.

## 7. Current implementation boundary

The React frontend is the active Farm2U application. Some data and interactions are demonstration or local UI state, including sample marketplace/mandi content and parts of the checkout flow. A visible screen does not imply a production integration. Before launch, verify Supabase persistence, authentication and authorization, live mandi sourcing, payment processing, order persistence, delivery tracking, AI configuration, and production CORS/security settings.

## 8. Acceptance criteria

- npm install and npm run dev from frontend/ start the active application.
- npm run build completes without TypeScript or bundler errors.
- The app can be configured for Supabase without committing credentials.
- The optional AI service can be installed from its requirements file and started independently.
- README setup instructions and this requirements document describe the same active architecture.

## 9. Vercel deployment

- Deploy the React/Vite frontend with the Vercel project Root Directory set to `frontend`.
- Vercel uses `frontend/vercel.json`: `npm ci`, `npm run build`, and `dist` as the output directory.
- The Vite 8 build requires Node.js 20.19+ or 22.12+; the package requires Node.js 22.12 or newer.
- Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and (when enabling hosted chat/voice) `VITE_AI_API_URL` in the Vercel project.
- The FastAPI/Ollama assistant is a separate service. It needs a reachable Ollama endpoint and CORS configuration for the deployed frontend; a Vercel static deployment does not provide the local Ollama service.
