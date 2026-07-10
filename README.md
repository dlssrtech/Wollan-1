# Wollan multi-panel clone

A clean-room implementation of the Wollan-style admin, driver, and merchant panels with API routes, PostgreSQL schema, and seeded credentials.

## Local URLs and credentials

| Panel | URL | Email | Password |
| --- | --- | --- | --- |
| Admin | `http://localhost:8080/login` | `admin@wolan.com` | `12345678` |
| Driver | `http://localhost:8080/driver-login` | `driver@wolan.test` | `12345678` |
| Merchant | `http://localhost:8080/merchant-login` | `merchant@wolan.test` | `12345678` |
| Admin | `http://localhost:5173/login` | `admin@wolan.com` | `12345678` |
| Driver | `http://localhost:5173/driver-login` | `driver@wolan.test` | `12345678` |
| Merchant | `http://localhost:5173/merchant-login` | `merchant@wolan.test` | `12345678` |

## Run

```bash
cp .env.example .env
docker compose up -d db
npm install
npm run dev
```

API base URL: `http://localhost:8080/api`. For hosted setup, see `DEPLOYMENT.md`.
API base URL: `http://localhost:8080/api`.

## Included features

- JWT login for admin, driver, and merchant roles.
- Admin dashboard summaries and user list APIs.
- Merchant order creation and order history.
- Driver order status updates.
- PostgreSQL migrations/seed data in code and `db/init.sql` for containers.
