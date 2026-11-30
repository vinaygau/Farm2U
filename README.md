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

## Notes

- Orders, checkout, and portions of the marketplace are currently UI/prototype flows; verify persistence and payment integrations before production use.
- Do not place service-role keys, passwords, or payment secrets in frontend environment variables.




