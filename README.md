# Glowfy

Modern appointment booking system tailored for spas and wellness businesses.

## Tech

- Frontend: React (Vite) + Tailwind
- Backend: Django + Django REST Framework + JWT (SimpleJWT)
- DB: PostgreSQL
- Dev/Deploy: Docker Compose

## Local development (Docker)

1. Start services

```bash
docker compose up --build
```

2. Backend API

- API base: `http://localhost:8000/api/`
- Admin: `http://localhost:8000/admin/`

3. Frontend

- App: `http://localhost:5173/`

## Notes

This codebase runs in **single-spa mode** (one active spa) but is structured so it can be extended to multi-spa later.
