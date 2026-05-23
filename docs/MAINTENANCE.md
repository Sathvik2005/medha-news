# Maintenance & Runbook — Medha

## Logs & monitoring
- Centralize server logs (e.g., Azure Monitor, Datadog); monitor `/api/summarize` error rates and latency.

## Backups
- If using file store, back up `data/` frequently; in production use DB snapshots.

## Incident response
1. Triage & identify impacted endpoints.
2. If LLM costs spike, pause summarization queue and investigate usage.
3. Restore from backups if data corruption occurs.

## Routine tasks
- Rotate VAPID/OpenAI keys quarterly.
- Audit dependencies monthly.
