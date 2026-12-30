# Development Guide

## Setup

1. `npm install`
2. `cp .env.example .env`
3. Create `app/.env.local`
4. Start MongoDB
5. `npm run dev` (starts frontend on port 3000 and API on port 5000), or run `npm run dev:web` and `npm run dev:api` in two terminals.

## Ports

- Frontend (Next.js): http://localhost:3000 (set by `-p 3000` in `package.json`)
- Backend (Express API): http://localhost:5000 (set by `PORT` in `.env`)

When you change a port, also update the related values:
- Backend port: `PORT` and `API_PUBLIC_URL` in `.env`, and `NEXT_PUBLIC_API_URL` (used by frontend and image config).
- Frontend port: the `-p` value in `package.json` scripts, `CORS_ORIGIN` and `NEXT_PUBLIC_SITE_URL` in `.env`.

## Code Style

- TypeScript strict mode.
- ESLint for frontend.
- Zod for request validation.
- Mongoose schemas with indexes.

## Adding a Module

Backend module in `app/api/modules/<name>`: model, service, controller, routes, validation. Register in `app.ts`.

Frontend: page in `app`, components in `components`, API calls via `services`.

## Testing

- Backend tests in `app/api/tests` using Vitest + supertest.
- Run `npm run test:api`.

## Build

- `npm run build:api`, `npm run build`.
- Fix all type/lint errors before commit.