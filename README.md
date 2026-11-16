# ojekkit-backend

Open-source GoRide backend built with **Bun**, **Hono**, **Redis**, and **Supabase**.

## Quick Start (Docker)

```bash
cp .env.example .env
docker compose up -d --build
```

Check health:

```bash
curl http://localhost:3000/health
```

## Local Development (without containerizing API)

```bash
docker compose up -d redis
cp .env.example .env
bun install
bun run dev
```

## Endpoints

* `GET /health` — Service & dependency status (`redis`, `supabase`)
* `POST /api/v1/drivers/location` — Update driver live coordinates in Redis GEO
* `DELETE /api/v1/drivers/location` — Remove driver from online pool
* `GET /api/v1/drivers/nearby` — Query nearby online drivers (`lat`, `lng`, `radiusKm`, `limit`)
* `POST /api/v1/rides/estimate` — Estimate distance & fare (IDR)
* `POST /api/v1/rides/:id/accept` — Atomically claim a ride using a Redis lock
