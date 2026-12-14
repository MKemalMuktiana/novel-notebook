# Implementation Plan: Novel Notebook Web App

**Date:** 2026-12-08
**Design Reference:** documentation/2026-12-07-novel-notebook-design.md
**PRD:** documentation/2026-12-08-novel-notebook-prd.md

## Goal

Build a web app for novel writing ("novel notebook") with:

- Backend: Go (Gin or Chi — pending decision)
- Frontend: React (Vite)
- Storage: file JSON (`data/novels.json`) — no database

## Preconditions

- Design doc finalized (see design doc for full decisions).

## Implementation Plan

### Phase 1 — Backend Foundation

- Scaffold Go module + HTTP framework (Gin or Chi).
- Implement file-based JSON storage.
- Implement APIs:
  - Novels: GET `/api/novels`, POST `/api/novels`, GET `/api/novels/{id}`
  - Chapters: POST `/api/novels/{id}/chapters`, PUT `/api/novels/{id}/chapters/{chapterId}`
- Wire autosave handler: update content → hitung wordCount → update writingTime → simpan ke file.

### Phase 2 — Frontend Foundation

- Scaffold React (Vite).
- API client + state management.
- Pages: Dashboard, Editor, Settings.

### Phase 3 — Features (per story)

1. **Story: Novel management**
   - Create novel, list novels (Dashboard).

2. **Story: Chapter management & drafting**
   - Create chapter, edit draft (markdown), autosave, word count real-time, writing time.

3. **Story: Settings & theming**
   - Settings page: change color theme, usability (one option for testing).

### Phase 4 — Integration & Polish

- Wire frontend-backend.
- Error handling (autosave fail, network).
- Basic tests.

## Acceptance Criteria

- Novel creation works.
- Chapter drafting + autosave + word count works.
- Writing time tracking works.
- Settings (theme + usability) works.

## Out of Scope (MVP)

- Database, auth, collaboration, rich text, export.
