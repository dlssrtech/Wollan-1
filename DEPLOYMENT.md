# Deployment guide

## Vercel

1. Create a PostgreSQL database (Vercel Postgres, Neon, Supabase, or any Postgres provider).
2. Add these environment variables in Vercel Project Settings:
   - `DATABASE_URL`: PostgreSQL connection string.
   - `JWT_SECRET`: a long random secret.
   - `PORT`: optional; Vercel ignores it for serverless functions.
3. Deploy the repository. Vercel runs `npm run build`, serves files from `public/`, and routes `/api/*` to the Express API function.
4. Open the deployed panel URLs:
   - Admin: `https://<your-domain>/login`
   - Driver: `https://<your-domain>/driver-login`
   - Merchant: `https://<your-domain>/merchant-login`

## Seeded credentials

| Panel | Email | Password |
| --- | --- | --- |
| Admin | `admin@wolan.com` | `12345678` |
| Driver | `driver@wolan.test` | `12345678` |
| Merchant | `merchant@wolan.test` | `12345678` |

The API creates missing tables and seed rows on first request, so the database only needs to exist before deployment.

## Local verification

```bash
cp .env.example .env
docker compose up -d db
npm install
npm run build
npm test
npm run dev
```

Then visit `http://localhost:8080/login`, `http://localhost:8080/driver-login`, or `http://localhost:8080/merchant-login`.
