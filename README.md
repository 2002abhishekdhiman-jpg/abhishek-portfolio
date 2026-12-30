# Abhishek Portfolio

AI-powered full stack developer portfolio built as an npm workspaces monorepo.

## Project Overview

- Public website: home, about, projects, skills, experience, education, services, blog, contact, resume.
- Admin dashboard: content CRUD, messages, analytics, AI Studio, settings.
- Backend: Express + TypeScript + MongoDB (Mongoose).
- Frontend: Next.js 16 (App Router) + React 19 + Tailwind CSS 4.
- AI: Ask Abhishek chatbot with retrieval and streaming, provider configurable (OpenAI, Anthropic, Google Gemini).

## Technology Stack

- Node.js 24+, npm 12+
- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, GSAP, Radix UI
- Backend: Express 5, TypeScript, Mongoose 9, Zod, JWT, bcryptjs, multer, helmet, pino
- Database: MongoDB
- Storage: Cloudinary (production) or local uploads (development)
- Testing: Vitest + supertest

## Folder Structure

```
abhishek-portfolio/
  app/          Next.js frontend (root) + Express backend
    api/        API routes (Express) within the Next.js project
    public/     Static assets
  packages/
    shared-types/
    shared-utils/
  docs/         Project documentation
  .env.example
  package.json
```

## Prerequisites

- Node.js 24+
- npm 12+
- MongoDB 7+ (local or Atlas)

## Installation

```bash
npm install
cp .env.example .env
```

Create `app/.env.local` with:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Environment Setup

Edit `.env` at the repository root. See `.env.example` for all variables.

Required for backend startup:
- MONGODB_URI
- JWT_ACCESS_SECRET, JWT_REFRESH_SECRET (32+ chars in production)

Optional:
- Cloudinary credentials for file storage
- AI provider credentials for chatbot
- Email SMTP credentials for contact notifications
- ADMIN_* for first admin account

## Database Setup

Start MongoDB locally or provide an Atlas URI in MONGODB_URI. The backend connects on startup.

## Local Development

```bash
# Terminal 1
npm run dev:api

# Terminal 2
npm run dev:web
```

Or start both at the same time with `npm run dev`.

- Web (frontend): http://localhost:3000
- API (backend): http://localhost:5000
- Health: http://localhost:5000/api/health

Frontend port is set by `-p 3000` in the root `package.json` scripts. Backend port is set by `PORT` in `.env`. If you change either port, update `NEXT_PUBLIC_API_URL`, `API_PUBLIC_URL`, `CORS_ORIGIN`, and `NEXT_PUBLIC_SITE_URL` in `.env` to match.

## Create First Admin

```bash
# Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME in .env
npm run create-admin --workspace @abhishek/api
# Then remove ADMIN_PASSWORD from .env
```

## Commands

| Script | What it does |
|---|---|
| `npm run dev:web` | Start Next.js dev server |
| `npm run dev:api` | Start Express dev server |
| `npm run build:web` | Build frontend for production |
| `npm run build:api` | Build backend for production |
| `npm run start:web` | Start built frontend |
| `npm run start:api` | Start built backend |
| `npm run lint` | Lint frontend |
| `npm run typecheck` | Type-check all workspaces |
| `npm run test:api` | Run backend tests |

## Testing

```bash
npm run test:api
```

44 tests covering auth, CRUD, and API endpoints.

## Production Build

```bash
npm run build:api
npm run build:web
```

## Deployment Instructions

### Backend
1. Set NODE_ENV=production and all required env vars.
2. Ensure MongoDB is reachable.
3. Set COOKIE_SECURE=true and COOKIE_DOMAIN if needed.
4. Set CORS_ORIGIN to the frontend URL.
5. Run `npm run build:api` then `npm run start:api`.

#### Backend on Vercel
- Import the repository in Vercel and set **Root Directory** to `app/api`.
- Framework Preset: Other. Build Command: `npm run build`.
- `app/api/vercel.json` sends all routes to `app/api/api/index.ts`, the serverless entry point. This file reuses the same Express app and connects to MongoDB on each cold start.
- Add these environment variables in Vercel: `NODE_ENV=production`, `MONGODB_URI`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (32+ chars each), `CORS_ORIGIN` (frontend URL, comma-separated if more), `API_PUBLIC_URL` (the backend Vercel URL), `COOKIE_SECURE=true`, and Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
- Local file uploads do not work on Vercel. Cloudinary is required in production.
- In production, auth cookies use `SameSite=None; Secure` so the admin login works when the frontend and API are on different domains.
- Add your MongoDB Atlas IP access for Vercel (or allow `0.0.0.0/0`).

### Frontend
1. Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SITE_URL.
2. Run `npm run build:web` then `npm run start:web`.
3. Or deploy to Vercel/Netlify.

#### Frontend on Vercel
- Root Directory: repository root. Framework Preset: Next.js.
- Required env var: `BACKEND_URL` (backend URL, no `/api`). It is server-side only, so you can keep it private/sensitive.
- The rewrite in `next.config.ts` sends `/api-proxy/*` to `BACKEND_URL/api/*`. The browser uses `/api-proxy` automatically on non-localhost domains, so no `NEXT_PUBLIC_*` variable is needed on Vercel.
- Metadata uses `VERCEL_PROJECT_PRODUCTION_URL` automatically when `NEXT_PUBLIC_SITE_URL` is not set.
- This keeps auth cookies on the frontend domain (first-party). The admin login, CSRF token, and uploads then work in all browsers, including browsers that block third-party cookies.
- Redeploy after you change any env variable.

### File Storage
- Production requires Cloudinary credentials.
- Local uploads are for development only.

### AI Provider
- Set AI_PROVIDER and the matching API key.
- Chatbot returns 503 when not configured.

## Documentation

- docs/api.md
- docs/database.md
- docs/architecture.md
- docs/development.md

## Admin Access

Admin area is at `/admin/login`. No public registration. Roles: admin (full), editor (content + analytics events).

## Security Notes

- Auth uses httpOnly cookies (access_token, refresh_token) plus csrf_token cookie.
- State-changing admin requests require X-CSRF-Token header.
- No tokens in localStorage.
- Rate limiting on API, auth, contact, analytics, GitHub.
- Input validation with Zod; Mongoose validation.
- Error responses never leak stack traces or secrets."# abhishek-portfolio" 
