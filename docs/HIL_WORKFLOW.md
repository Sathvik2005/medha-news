# Human-in-the-Loop (HIL) Workflow

Medha's HIL workflow ensures AI-generated content is auditable and editable by humans before being published or used.

## Flow
1. LLM generates a summary (server persists to `data/summaries.json` with an `id`).
2. UI shows summary and provides `Approve`, `Reject`, and `Edit` actions that POST to `/api/feedback`.
3. Approved summaries get `approved=true`; rejected get `approved=false` and an optional `feedback` note.
4. Edited summaries replace the persisted `summary` field and clear `approved` (review required again).

## Roles
- Reviewer: person who validates summaries (can edit, approve, reject).
- Consumer: end-user who reads approved digests/summaries.

## Audit & Traceability
- Each persisted artifact includes: `id`, `model`, `deterministic` flag, `createdAt`, `approved` state, and `feedback` notes.
- Store historical versions or a change log if you require full provenance.

## UX suggestions
- Provide reviewer filters (unreviewed, approved, rejected), search, and pagination.
- Show LLM prompt (or prompt template) and model metadata to help reviewers understand context.
