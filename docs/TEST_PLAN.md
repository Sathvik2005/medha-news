# Test Plan — Medha

## Unit tests
- Test `lib/medha-library` helpers, `lib/server-store` read/write behavior (mock FS).

## Integration tests
- API routes: `/api/summarize`, `/api/digest`, `/api/feedback` with mocked LLM and news sources.

## End-to-end
- E2E flows: fetch news → generate digest → reviewer approves → digest visible as approved.

## Manual QA checklist
- Generate deterministic summary and ensure `approved` field is `null` until reviewed.
- Offline save & retrieval from IndexedDB.
