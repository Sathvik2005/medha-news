# Deployment Guide — Medha (Dev → Production)

## Environment variables
- `OPENAI_API_KEY` — LLM API key (optional)
- `NEWSAPI_KEY` / `GNEWS_KEY` — news data sources
- `VAPID_PUBLIC` / `VAPID_PRIVATE` — web-push keys for notifications
- `NODE_ENV` — `development` or `production`

## Deploy to Vercel (recommended for Next.js)
1. Import the GitHub repository into Vercel.
2. Set the environment variables in the Vercel project settings.
3. Use `npm run build` and `npm start` (Vercel handles this automatically).

## Containerized deployment
- Build Docker image with Node 18/20 base, copy project, run `npm ci && npm run build`.
- Store secrets in environment variables or secret manager; do not commit `.env` files.

## Production data store
- Replace file-based `lib/server-store.ts` with a DB-backed implementation (Postgres/Redis/Cosmos). Use environment-specific connection strings.

## CI
- Add GitHub Actions to run `npx tsc --noEmit` and unit tests on PRs.
