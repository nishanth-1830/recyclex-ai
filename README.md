# RecycleX: Smart Recycling Platform

RecycleX is an AI-powered web app that helps people identify waste and dispose of it correctly. Upload a photo of an item and the app tells you what it is, what it is made of, whether it can be recycled, and how to dispose of it.

## Features

- **AI waste scanner:** upload a photo and get the item name, material, category, recyclability, recycling and disposal instructions, an eco tip and a confidence level
- **Honest results:** unclear photos are rejected with a request for a better one, and "depends on local facilities" is used when acceptance varies
- **AI recycling assistant:** a chat for recycling questions, with saved conversation history
- **Scan history:** view details and delete scans
- **Dashboard:** statistics calculated from real database records
- **Secure accounts:** registration, login, logout, password reset and profile

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express |
| Database, auth, storage | Supabase (PostgreSQL, Auth, Storage) |
| AI | Google Gemini API (vision and text) |

## Security

- Supabase Auth, with the login token verified by the backend on every request
- Row Level Security on every table, and a private image bucket
- Every backend query is filtered by the logged-in user's id
- Upload validation: JPG, PNG or WEBP only, up to 5 MB, and file contents checked
- Rate limiting on all routes, with a stricter limit on AI routes
- The Gemini and Supabase secret keys stay on the server and are never in the frontend or in Git

## Project structure

```
recyclex/
├── frontend/    React app (pages, components, services, hooks, contexts)
├── backend/     Express API (routes, controllers, middleware, services, config)
└── database/    SQL scripts for Supabase
```

## Run it locally

### 1. Requirements

Node.js (LTS), Git, a free Supabase project and a Gemini API key from Google AI Studio.

### 2. Database

In the Supabase SQL Editor, run these files in order:

1. `database/01_tables.sql`
2. `database/02_security.sql`
3. `database/03_storage.sql`

### 3. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in the values, then:

```bash
npm run dev
```

The API runs on http://localhost:5000.

### 4. Frontend

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` and fill in the values, then:

```bash
npm run dev
```

The app runs on http://localhost:5173.

## Environment variables

**backend/.env**

```
PORT=5000
FRONTEND_URL=http://localhost:5173
SUPABASE_URL=
SUPABASE_SECRET_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=
```

**frontend/.env**

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_URL=http://localhost:5000
```

Never commit `.env` files.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | /api/health | Server check |
| GET | /api/me | Verify the logged-in user |
| POST | /api/scan | Analyze and save a waste image |
| GET | /api/scans | List your scans |
| GET | /api/scans/stats | Your scan statistics |
| GET | /api/scans/:id | One scan |
| DELETE | /api/scans/:id | Delete a scan and its image |
| POST | /api/chat | Ask the recycling assistant |
| GET | /api/chat/history | Your conversations and messages |

## Disclaimer

Recycling rules differ between cities and countries. RecycleX gives general guidance, so always check with your local waste authority.