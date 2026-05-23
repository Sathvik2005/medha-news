# Medha — News & Intelligence Digest

Medha is a lightweight Next.js 14 TypeScript application that aggregates news, produces AI-generated digests and summaries, and supports a human-in-the-loop (HIL) review workflow. It includes offline saving, bookmarks, push notifications and server-side persistence for generated artifacts (dev PoC).

Key features
- Deterministic AI summaries (temperature=0 option) and persisted outputs for audit.
- Human-in-the-loop reviewer UI to approve/reject/edit generated summaries.
- AI digest generation (top stories, highlights, action items).
- Offline reading via IndexedDB (`lib/offline-store.ts`).
- Bookmarks, read-later, and local library persistence.
- Server-side file-backed store for development (`lib/server-store.ts` / `app/api/*` routes).

Quick start (development)
1. Install dependencies:

```bash
npm install
```

2. Create local env (example `.env.local`):

```
OPENAI_API_KEY=sk-...
NEWSAPI_KEY=...
GNEWS_KEY=...
VAPID_PUBLIC=...
VAPID_PRIVATE=...
```

3. Run in dev mode:

```bash
npm run dev
```

APIs (local dev)
- `POST /api/summarize` — generate and persist a summary. Accepts `{ text, flavor, deterministic }`.
- `POST /api/digest` — generate an AI digest for a list of articles.
- `GET|POST /api/feedback` — list persisted summaries and submit HIL feedback (approve/reject/edit).
- `GET|POST /api/sync` — simple library sync scaffold.

Notes
- This project currently uses a file-based `data/` store for development. Do not use this in production.
- To fully verify locally run `npx tsc --noEmit` after `npm install`.

Contributing
- Open an issue or PR on the repository. For significant changes please open a draft PR first.

License
- MIT

