# System Architecture

## Overview

Monorepo with frontend (Next.js) and backend (Express) communicating over HTTP with cookies.

## Frontend

- Next.js 16 App Router
- Server components for public pages with metadata
- Client components for admin dashboard
- API client with cookie auth and CSRF
- Theme provider (dark/light)

## Backend

- Express 5 with TypeScript
- Mongoose models
- Zod validation
- JWT auth with httpOnly cookies
- CSRF double-submit
- Rate limiting
- Central error handler

## Data Flow

1. Browser requests page -> Next.js renders (SSR/SSG).
2. Client calls `/api/*` -> Express -> MongoDB.
3. Admin writes require auth + CSRF; validated; logged.

## AI

- Provider configurable via env.
- Embeddings stored for retrieval.
- Chatbot endpoint uses retrieval + LLM.
- AI Studio admin page for status/testing.

## File Storage

- Cloudinary when configured; local uploads fallback in dev.

## Caching

- API read routes use Cache-Control headers.
- GitHub API responses cached server-side.