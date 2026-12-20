# Sunrise Seeds

Bilingual website with a CMS dashboard (`frontend/`, Next.js) and API (`backend/`, Express + MongoDB).

## Try it without a database

```sh
cd backend && npm install && npm run dev:memory
cd frontend && npm install && npm run dev
```

Site: http://localhost:3000 · Dashboard: http://localhost:3000/dashboard (`admin@example.com` / `sunrise123`). Nothing is kept after the API stops. The first start downloads a MongoDB binary (about 600 MB).

## Run with MongoDB Atlas

1. Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI`, the four secrets, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Copy `frontend/.env.example` to `frontend/.env`, using the same `REVALIDATE_SECRET`.
3. `cd backend && npm run seed && npm run dev`
4. `cd frontend && npm run dev`

Email (SMTP app password), Telegram and tracking pixels are set in the dashboard under **Settings**.

## Docker

Needs `backend/.env` and `frontend/.env` filled in as above. It uses the database in `MONGO_URI`.

```sh
docker compose up -d --build
docker compose exec api node src/seed/index.js   # only for an empty database
```

Without Atlas, add a local MongoDB container:

```sh
docker compose -f docker-compose.yml -f docker-compose.local-db.yml up -d --build
```

The site is on http://localhost:3000 and the API on port 5000, both reachable from this machine only. To change the public address or ports, copy `.env.example` to `.env` and rebuild.

On a server, put nginx in front for HTTPS and `X-Forwarded-For`, set `SITE_URL` to the real domain, and run `sudo chown -R 1000:1000 backend/uploads` so the API can save images.

## Production without Docker

`npm run build && npm start` in `frontend/`, `npm start` in `backend/` with `NODE_ENV=production`. Put a reverse proxy that sets `X-Forwarded-For` in front of the website.
