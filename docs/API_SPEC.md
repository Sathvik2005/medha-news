# API Specification — Medha

This file summarizes the internal server routes (serverless style) used by Medha.

## POST /api/summarize
Request JSON:
```json
{ "text": "...", "flavor": "short|medium|long", "deterministic": true|false }
```
Response JSON:
```json
{ "success": true, "summary": "...", "id": "uuid", "source": "openai|extractive" }
```

## POST /api/digest
Request JSON:
```json
{ "articles": [ ... ], "context": { "category": "ai", "location": "global", "source": "newsapi" } }
```
Response JSON:
```json
{ "success": true, "digest": { "title": "", "summary":"", "whyItMatters": "", "highlights": [], "actionItems": [], "topStories": [] } }
```

## GET /api/feedback
Response JSON:
```json
{ "success": true, "summaries": [ { "id": "..", "summary": "..", "createdAt": "..", "approved": true|false|null } ] }
```

## POST /api/feedback
Request JSON:
```json
{ "id": "uuid", "action": "approve|reject|edit", "note": "optional", "editedSummary": "optional text" }
```
Response JSON: `{ "success": true }` or error.

## GET|POST /api/sync
- GET returns `library.json` (server copy). POST writes a provided library JSON. (PoC)

## POST /api/notify
- Accepts test notification or registers push-related signals for VAPID/web-push integration.

## Notes
- All APIs assume dev environment and may write to `data/*.json` files. Replace with DB-backed endpoints in production.
