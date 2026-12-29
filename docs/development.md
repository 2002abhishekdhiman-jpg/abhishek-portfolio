# Development Guide

## Setup

1. `npm install`
2. `cp .env.example .env`
3. Create `app/.env.local`
4. Start MongoDB
5. `npm run dev:api` and `npm run dev`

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