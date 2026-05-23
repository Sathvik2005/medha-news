# Data Model — Medha

This document lists core entities and their common fields used throughout the app.

## Article
- `id`: string (unique)
- `title`: string
- `description`: string
- `url`: string
- `image`: string | null
- `publishedAt`: ISO timestamp
- `source`: string
- `category`: string
- `dataSource`: 'newsapi' | 'gnews' | 'mock'

## Summary
- `id`: uuid
- `articleId`?: string
- `summary`: string
- `flavor`: 'short'|'medium'|'long'
- `deterministic`: boolean
- `model`: string (e.g., 'openai')
- `createdAt`: ISO timestamp
- `approved`: boolean | null
- `feedback`: string | null

## Digest
- `id`: uuid
- `title`, `summary`, `whyItMatters`, `highlights[]`, `actionItems[]`, `topStories[]`
- `context`: { category, location, source }
- `createdAt`

## Library (client)
- bookmarks: array of saved articles
- readLater: array
- preferences: themeMode, defaultCategory, defaultLocation
