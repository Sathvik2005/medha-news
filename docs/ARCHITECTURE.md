# Architecture — Medha

## System overview
Medha is a simple web application composed of:
- Frontend: Next.js 14 app-router React client & server components.
- Server API routes: lightweight Node handlers in `app/api/*` for news, summarize, digest, feedback, sync.
- Persistence: file-backed JSON store (dev) via `lib/server-store.ts` and client-side IndexedDB (`lib/offline-store.ts`).
- Third-party: OpenAI (or similar) for LLM summarization, NewsAPI / GNews for article sources, VAPID/web-push for notifications.

## Components
- `app/page.tsx` — main UI, search, filters, digest generation.
- `components/*` — UI components: `NewsCard`, `DigestPanel`, `HilReviewer`, `CommandBar`.
- `app/api/*` — server routes for summarization, digest, feedback, sync.
- `lib/medha-library.ts` — client library model, persistence to localStorage.
- `lib/server-store.ts` — read/write JSON helper (dev-only file store).
- `lib/offline-store.ts` — IndexedDB offline store for article bodies.

## Data flow
1. Client requests `/api/news` → server queries NewsAPI/GNews → returns article list with metadata.
2. User clicks `Generate summary` → client posts to `/api/summarize` → server calls LLM (deterministic if requested) → writes summary to `data/summaries.json` → responds with `id`.
3. HIL reviewer fetches `/api/feedback` (GET) → lists summaries → reviewer can POST approve/reject/edit to `/api/feedback` → server updates persisted artifact.
4. Offline save uses IndexedDB to persist full article content on client.

## Scaling & production notes
- Replace file-backed store with a managed DB (Postgres, CosmosDB, DynamoDB) and add proper migrations.
- Add authentication (NextAuth) and per-user storage for bookmarks/summaries.
- Deploy to Vercel for static/serverless routes or containerized hosts for long-running tasks.
- Use a queue (Redis, Azure Queue) for heavy LLM calls and worker autoscaling.

## Diagrams
- Suggested diagrams to include in repo: component diagram, sequence diagram for summary generation, data model ER diagram. Use Mermaid in documentation for lightweight diagrams.
