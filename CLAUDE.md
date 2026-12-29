# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

EventHub is a full-stack event ticket booking app used for QA/test-automation training: Next.js 14 frontend (`frontend/`, port 3000), Express + Prisma + MySQL backend (`backend/`, port 3001), and a Playwright E2E suite (`tests/`). The root `package.json` only orchestrates; frontend and backend each have their own `package.json` and `node_modules`.

## Commands

```bash
npm run setup        # install deps in backend/ and frontend/ (root deps: npm install)
npm run dev          # backend (nodemon) + frontend (next dev) concurrently
npm run db:push      # prisma db push (non-interactive); `npm run migrate` is interactive
npm run seed         # seed 10 static events
npm run build        # build frontend
npm run lint         # frontend lint

npm test                                                       # all Playwright tests
npm run test:ui                                                # Playwright UI mode
npx playwright test tests/<file>.spec.js --reporter=line       # single file
npx playwright test -g "<test title>"                          # single test by name
docker compose up --build tests                                # run suite in the Playwright image
```

Local setup needs `backend/.env` (`DATABASE_URL`, `PORT`, `NODE_ENV`, `CORS_ORIGIN`) and `frontend/.env.local` (`NEXT_PUBLIC_API_URL=http://localhost:3001/api`); see README.md. Swagger UI is at `/api/docs`.

## Architecture

- **Backend** is plain JavaScript (no TypeScript), layered: `routes → controllers → services → repositories (Prisma)`. Validation lives in `validators/` (express-validator), domain errors in `utils/errors.js` are mapped to HTTP responses by `middleware/errorHandler.js`, and JWT auth is in `middleware/authMiddleware.js`. `app.js` builds the Express app; `server.js` handles DB connect and shutdown. Business rules and transactions (e.g. atomic seat decrement/restore on booking/cancel) belong in services.
- **Frontend** uses the App Router (`app/`), React Query v5 hooks in `lib/hooks/`, Axios client with interceptors in `lib/api/`, and shared types in `types/index.ts`. Components are a mix of `.jsx` and `.tsx`.
- **Playwright tests do not run against local servers.** `playwright.config.ts` sets `baseURL` to the hosted `https://eventhub.rahulshettyacademy.com`, Chromium only, `fullyParallel: false`, `retries: 0`. Tests are plain JS (`tests/<feature>.spec.js`), self-contained (log in → act → assert), using the shared test account from existing specs. The Dockerfile copies only `package*.json`, `playwright.config.ts` and `tests/`.

## Business rules that affect tests

- Max 6 user-created events and 9 bookings per user; overflow prunes the oldest (FIFO).
- Booking ref's first character is the event title's first character, uppercased.
- Seats decrease on booking and are restored on cancellation.
- Refund eligibility is client-side: 1 ticket eligible, more than 1 not.
- Accessing another user's booking returns "Access Denied". Seeded (static) events are immutable.

## Test conventions

- Locator priority: `data-testid` > role > label/placeholder > id > CSS class.
- No `page.waitForTimeout()`; use web-first assertions (`expect(...).toBeVisible()`).
- Detailed standards and domain references live in project skills under `.claude/skills/` (`playwright-best-practices`, `eventhub-domain` with api-reference, business-rules, ui-selectors, user-flows), plus workflow skills `generate-tests`, `review-tests`, `create-scenarios`, `test-strategy`. Scenario and strategy docs are in `docs/`.

## CI

`.github/workflows/`: `ci.yml` (PR checks: backend syntax + Prisma validate/format, schema drift over SSH, frontend type-check and build; also reusable via `workflow_call`), `deploy.yml` (runs CI as a gate, then deploys to the production server over SSH with PM2), `playwright.yml` (E2E run on Node 21.7.1). Prisma schema must be pre-formatted (`npx prisma format`) or CI fails.
