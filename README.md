# Farm2U

Farm2U is a direct farm-to-customer marketplace. The active application is the React + TypeScript frontend in [frontend](frontend/), with an optional FastAPI assistant service in [ai-backend](ai-backend/). Supabase provides the hosted data layer.

## Quick start

### Frontend

Requirements: Node.js 20.19+ or 22.12+ and npm.

~~~powershell
cd frontend
npm install
npm run dev
~~~

Vite prints the local URL (normally http://localhost:5173). Open that URL in a browser.

Production build and preview:

~~~powershell
npm run build
npm run preview
~~~

### Optional AI backend

Requirements: Python 3.10+ and a running Ollama service if local model responses are needed.

~~~powershell
cd ai-backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
~~~

The API listens on http://127.0.0.1:8000 by default. It provides versioned JSON chat and voice routes for Eternal Chat; see [docs/ETERNAL_CHAT_API.md](docs/ETERNAL_CHAT_API.md) for the request contract, authentication, CORS, and network setup. Set HOST, PORT, FRONTEND_URL, OLLAMA_HOST, OLLAMA_MODEL, SUPABASE_URL, and SUPABASE_KEY as needed. Keep credentials in environment variables or local .env files; never commit secrets.

## Project layout

- frontend/ — active React, TypeScript, Vite marketplace UI and Supabase client.
- ai-backend/ — FastAPI chat, conversation, and voice endpoints.
- supabase/ — SQL schema, migrations, and Supabase setup.
- docs/ — architecture, API, setup, and implementation reference documents.
- REQUIREMENTS.md — current product and technical requirements.

Start the active application from frontend/.

## Available frontend commands

Run from frontend/:

- npm run dev — start the development server.
- npm run build — type-check and create a production build.
- npm run lint — lint the source.
- npm run preview — serve the production build locally.

## Configuration

The frontend accepts VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. The backend accepts the variables listed above. See REQUIREMENTS.md for scope, environment needs, and current implementation boundaries.

## Deploy the frontend to Vercel

The repository is a monorepo. Deploy the React/Vite storefront as the Vercel project:

1. Import `vinaygau/Farm2U` into Vercel.
2. Set **Root Directory** to `frontend` and the framework preset to **Vite**.
3. Keep the build settings in [frontend/vercel.json](frontend/vercel.json): install with `npm ci`, build with `npm run build`, and publish `dist`.
4. Use Node.js 22.12 or newer. The frontend package declares this minimum for Vite 8.
5. Add the environment variables in Vercel Project Settings before deploying:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (use only the public anon/publishable key; keep Row Level Security enabled)
   - `VITE_AI_API_URL` (optional; the public HTTPS URL of a separately hosted Farm2U API)

Vercel serves the frontend. The optional FastAPI service in `ai-backend/` uses Ollama and is not part of this static Vite deployment. To enable chat and voice for site visitors, host that API separately, set `VITE_AI_API_URL` to its public HTTPS URL, and allow the Vercel site origin in the API's `FRONTEND_ORIGINS`. The frontend's localhost API default is for local development only.

Use [frontend/.env.example](frontend/.env.example) as the variable-name reference. Never put Supabase service-role keys or other server secrets in `VITE_*` variables.

## Notes

- Orders, checkout, and portions of the marketplace are currently UI/prototype flows; verify persistence and payment integrations before production use.
- Do not place service-role keys, passwords, or payment secrets in frontend environment variables.




