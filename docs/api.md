# API Documentation

Base URL: `http://localhost:5000/api` (configurable via NEXT_PUBLIC_API_URL).

## Envelope

Success:
```json
{ "success": true, "data": {}, "meta": {} }
```

Error:
```json
{ "success": false, "error": { "code": "CODE", "message": "...", "details": [] } }
```

## Health

- `GET /api/health` - server and database status.

## Public Content (GET, cached)

- `/api/profile`
- `/api/projects`, `/api/projects/:slug`
- `/api/skills`
- `/api/experience`
- `/api/education`
- `/api/services`
- `/api/testimonials`
- `/api/blog`, `/api/blog/:slug`
- `/api/resume`
- `/api/settings`
- `/api/github/username`, `/api/github/repos`, `/api/github/activity`, `/api/github/user`

## Public Write

- `POST /api/contact` - submit contact message.
- `POST /api/analytics` - record analytics event.
- `POST /api/chatbot` - ask chatbot.
- `POST /api/newsletter/subscribe` - subscribe.
- `POST /api/newsletter/unsubscribe` - unsubscribe.

## Auth

- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Admin (requires auth + CSRF for writes)

Prefix `/api/admin`. Modules: users, settings, contact, analytics, uploads, newsletter, profile, projects, skills, experience, education, services, testimonials, blog, resume, chatbot.

Permissions: `users:manage`, `settings:manage`, `messages:manage`, `analytics:read`, `content:write`.

## Rate Limits

- General API: 300 requests / 15 min.
- Auth: 10 / 15 min.
- Contact: 10 / 15 min.
- Analytics: 60 / min.
- GitHub: 30 / min.

## Auth Cookies

- `access_token` (httpOnly, path /)
- `refresh_token` (httpOnly, path /api/auth)
- `csrf_token` (readable, path /) - send value in `X-CSRF-Token` header for state-changing requests.