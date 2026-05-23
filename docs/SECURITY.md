# Security Checklist — Medha

## Secrets
- Never commit API keys or `.env` files. Use environment variables or secret stores.

## Input validation
- Validate and sanitize any external article fields before storing or rendering.

## Rate limiting
- Apply rate limits to `/api/summarize` and `/api/digest` to avoid abuse and excessive OpenAI costs.

## Dependencies
- Keep dependencies up to date; run `npm audit` periodically.

## CORS & CSP
- Configure a strict Content Security Policy and allow origins you control.

## Production hardening
- Use HTTPS, secure cookies, and HSTS.
- Use provider-managed secrets and key rotation for VAPID and OpenAI keys.
