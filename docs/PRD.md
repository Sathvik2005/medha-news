# Product Requirements Document — Medha

## Overview
Medha is a lightweight news aggregation and intelligence digest application that combines live news feeds with AI-generated summaries and digests, plus a human-in-the-loop (HIL) workflow to ensure deterministic, auditable outputs.

## Target users
- Knowledge workers and analysts who need quick daily briefs.
- Product managers and engineers evaluating news impact on products.
- Researchers and readers who want curated topic-based feeds with summaries.

## Goals
- Produce concise, accurate digests and summaries of daily news per topic.
- Ensure deterministic AI outputs for auditability and reproducibility.
- Allow humans to review, approve, edit, and persist AI artifacts (HIL).
- Support offline reading and basic cross-device sync (PoC).

## Success metrics
- Time-to-digest: generate a digest under 20s for 10 articles (with cached model responses).
- Human approval rate: >75% approve without edits on pilot dataset.
- User retention: 7-day retention > 20% for early testers.
- Latency and availability: 99% uptime for API endpoints during working hours.

## Key features (MVP)
- News aggregation from external APIs (NewsAPI / GNews) + fallback mocks.
- Article cards with metadata, trust indicators, and read-later/bookmarks.
- Deterministic summarization (`deterministic=true` -> temperature=0) and persisted outputs.
- Digest generation (title, summary, whyItMatters, highlights, actionItems, topStories).
- HIL reviewer UI and feedback API (approve/reject/edit), plus server-side storage for artifacts.
- Offline reading via IndexedDB.

## Non-goals (MVP)
- Production-grade authentication and multi-user permissioning.
- Multi-region deployment and autoscaling beyond simple container hosting.

## Constraints & assumptions
- PoC server uses file-backed storage under `data/` for simplicity.
- OpenAI API keys may or may not be present — the app supports a fallback extractive summarizer.

## Timeline (example)
- Week 1: Finalize API contracts, add deterministic summarization and persistence.
- Week 2: Implement HIL reviewer UI and offline store; user testing with 5 analysts.
- Week 3: Address feedback, add automated tests, prepare deployable artifact and docs.
