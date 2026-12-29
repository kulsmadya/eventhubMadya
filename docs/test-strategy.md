# EventHub — Test Strategy: Booking Management

Generated: 2026-12-18
Input: `docs/test-scenarios.md` (73 scenarios). Consumed by `/generate-tests`.

## Current state
- Only one spec exists: `tests/booking-management.spec.js` (E2E, 6 tests: TC-001, 002, 003, 004, 006, 102). Everything is E2E today.
- No unit/component runner is installed (no jest/vitest/testing-library in `backend/` or `frontend/`), and `playwright.config.ts` targets only the hosted site `https://eventhub.rahulshettyacademy.com`. Practical consequence: the API layer is implementable now with Playwright's `request` fixture against that host; Unit and Component layers need tooling (see "Tooling prerequisites").

## Distribution

| Layer | Count | Share | Focus | Run time |
|---|---|---|---|---|
| E2E | 11 | 15% | Critical user journeys across real UI + backend | ~15–20 s each (4 s refund wait, UI login) |
| Component | 19 | 26% | UI states, refund logic, dialogs, error/empty/loading | < 1 s each (fake timers) |
| Unit | 2 | 3% | Pure helpers (booking ref generation) | < 50 ms each |
| API | 41 | 56% | Business rules, validation, auth/ownership, FIFO, pagination | ~0.3–1 s each |
| **Total** | **73** | 100% | | |

Shape: API is the base, Component the middle, E2E the tip. Unit is intentionally thin because `bookingService.js` keeps nearly all rules inside DB-touching methods; the only pure logic is the ref generator, which is not exported yet.

## E2E layer (11)
Source under test: `frontend/app/bookings/**`, `BookingCard.jsx`, full stack

| ID | Scenario |
|---|---|
| TC-001 | View bookings list with existing bookings |
| TC-002 | View single booking detail page |
| TC-003 | Cancel a single booking from the detail page |
| TC-004 | Clear all bookings from the bookings list page |
| TC-005 | Navigate back to bookings list from detail page |
| TC-006 | Navigate to bookings via "View My Bookings" after completing a booking |
| TC-008 | Cancel a booking directly from the list card |
| TC-102 | Booking reference first character matches event title first character |
| TC-103 | Refund eligibility — single ticket booking is eligible |
| TC-200 | Cross-user booking access returns "Access Denied" (UI) |
| TC-506 | Cancel booking success — toast and redirect |

## API layer (41)
Source under test: `routes/bookingRoutes.js`, `validators/bookingValidator.js`, `bookingService.js`, `bookingRepository.js`, `authMiddleware.js`

| ID | Scenario |
|---|---|
| TC-007 | Lookup booking by reference via API |
| TC-009 | Booking list is ordered newest first |
| TC-100 | FIFO pruning — 10th booking replaces oldest booking from a different event |
| TC-101 | FIFO pruning — same-event fallback permanently burns a seat |
| TC-106 | Total price is calculated as price × quantity |
| TC-107 | Bookings page shows max 10 bookings per page (pagination) |
| TC-108 | Cancelling a booking releases seat count for dynamic events (computed) |
| TC-110 | Failed booking at the 9-booking limit still prunes the oldest booking |
| TC-111 | Clear all removes only the current user's bookings |
| TC-112 | Bookings list filters by eventId and status |
| TC-201 | Cross-user booking access returns 403 via API |
| TC-202 | Cross-user booking cancellation is rejected (404) via API |
| TC-203 | Unauthenticated access to bookings list returns 401 |
| TC-204 | Unauthenticated access to booking detail returns 401 |
| TC-205 | Unauthenticated DELETE /api/bookings returns 401 |
| TC-206 | Cross-user booking lookup by ref returns 403 |
| TC-208 | Cross-user GET returns 403 while cross-user DELETE returns 404 |
| TC-209 | Bookings list never includes another user's bookings |
| TC-301 | GET /api/bookings/:id with non-existent ID returns 404 |
| TC-302 | Create booking with insufficient seats returns 400 |
| TC-303 | Create booking for non-existent event returns 404 |
| TC-304 | Create booking with missing required fields returns 400 |
| TC-305 | Create booking with quantity = 0 or negative returns 400 |
| TC-306 | Create booking with quantity > 10 returns 400 |
| TC-307 | Cancel a booking that has already been cancelled returns 404 |
| TC-309 | Validation: customerName shorter than 2 characters |
| TC-310 | Validation: invalid email format |
| TC-311 | Validation: phone too short or containing letters |
| TC-312 | Validation: eventId missing, zero or non-numeric |
| TC-313 | Validation: quantity non-numeric or decimal |
| TC-314 | GET /api/bookings/:id with a non-numeric id |
| TC-315 | Phone with allowed punctuation is accepted |
| TC-400 | Exactly 9 bookings — adding a 10th prunes oldest from a DIFFERENT event (preferred) |
| TC-401 | Exactly 9 bookings all from same event — 10th triggers same-event fallback and burns seat |
| TC-402 | Booking with quantity = 1 (minimum) — full happy path |
| TC-403 | Booking with quantity = 10 (maximum) |
| TC-406 | Clear all bookings when only one booking exists |
| TC-407 | Pagination on bookings list (API) — page 2 with partial results |
| TC-409 | Pagination beyond the last page |
| TC-410 | Clear all with zero bookings |
| TC-411 | Cancelling one of two same-event bookings restores only its seats |

## Component layer (19)
Source under test: `RefundEligibility` and `BookingDetailPage` in `bookings/[id]/page.tsx`; `BookingsContent` in `bookings/page.tsx`; `BookingCard.jsx`; `ConfirmDialog`

| ID | Scenario |
|---|---|
| TC-104 | Refund eligibility — multi-ticket booking is NOT eligible |
| TC-105 | Refund eligibility spinner shows for approximately 4 seconds |
| TC-109 | Bookings list shows "Clear all bookings" button whenever bookings exist |
| TC-300 | Navigate to non-existent booking ID shows "Booking not found" |
| TC-308 | Bookings page shows error state when server is unreachable |
| TC-404 | Refund eligibility boundary — quantity = 2 is NOT eligible (just above threshold) |
| TC-500 | Bookings list shows skeleton loading state while fetching |
| TC-501 | Bookings list shows empty state when user has no bookings |
| TC-502 | Booking detail page shows loading spinner while fetching |
| TC-503 | Cancel booking confirmation dialog appears before deletion |
| TC-504 | Cancel booking dialog close without confirming does NOT cancel |
| TC-505 | Booking detail breadcrumb displays the booking reference |
| TC-507 | "Clear all bookings" button shows "Clearing..." while in progress |
| TC-508 | Refund eligibility — "Check eligibility" button hidden after result shown |
| TC-509 | Booking detail shows "Access Denied" state for 403 errors |
| TC-510 | Bookings page pagination UI renders when total exceeds page size |
| TC-511 | Clear all: dismissing the confirm dialog does nothing |
| TC-512 | Error state offers Retry |
| TC-513 | Cancel failure shows error toast and closes dialog |

## Unit layer (2)
Source under test: `randomRef`, `generateUniqueRef` in `backend/src/services/bookingService.js`

| ID | Scenario |
|---|---|
| TC-405 | Booking reference uniqueness — collision retry mechanism |
| TC-408 | Event title starting with a number — booking ref prefix is uppercase of that character |

## Decision rationale (contested assignments)

| Scenario | Scenarios said | Assigned | Why |
|---|---|---|---|
| TC-102 booking-ref prefix | E2E / API | E2E (+ API, TC-408 Unit) | Critical rule, kept at three layers for defence in depth: `randomRef` (unit), `createBooking` response (API), visible ref (E2E, already automated). |
| TC-103 / 104 / 404 refund eligibility | E2E | 103 E2E, 104 + 404 Component | Logic is client-side only (`quantity === 1` in `RefundEligibility`), no backend. One E2E proves wiring end to end; the multi-ticket and boundary cases need only a rendered component with a quantity prop. Each E2E run wastes 4 s on the spinner. |
| TC-105 spinner duration | E2E / Component | Component | Needs fake timers, which are exact; a real 4 s wait in E2E is slow and flaky. |
| TC-106 price = price x quantity | E2E / API | API | Computed in `createBooking` (`parseFloat(event.price) * quantity`); assert `totalPrice` in the POST response. |
| TC-107, 407, 409 pagination | API | API (409 UI half moves to Component 510) | `bookingService.getBookings` builds `pagination`; the UI empty-state-on-page-5 gap is a component concern. |
| TC-108, 411 seat release on cancel | API / E2E | API | Seats are computed in `getBookedQuantitiesForEvents`; assert via GET event after DELETE. No UI needed. |
| TC-300, 509 not-found / access-denied | E2E | Component | The page only branches on `error.status === 403`; a mocked error covers it. Real 403 is proven once by TC-200 (E2E) and TC-201 (API). |
| TC-308, 512, 513 error states | Component / E2E | Component | Failures are hard to trigger for real; mock the hook. |
| TC-500, 502, 507 loading states | Component / E2E | Component | Transient states are unreliable to catch in E2E. |
| TC-503, 504 cancel dialog | E2E / Component | Component (503 is also a step in E2E TC-003) | `ConfirmDialog` open/close is local state. |
| TC-005, 506 | E2E | E2E, merged into TC-002 / TC-003 | Back-navigation and toast+redirect are extra assertions in existing flows, not separate tests. |
| TC-402, 403 qty 1 / 10 | E2E | API | Bounds come from `validateCreateBooking` (`isInt({min:1,max:10})`); booking creation is covered end to end by TC-006. |
| TC-100, 101, 400, 401 FIFO pruning | API | API | Needs 9 bookings; creating them through the UI would take minutes. Setup via POST loop. Real DB is required (prune order depends on `createdAt`), so not unit. |
| TC-405 ref collision retry | Unit | Unit | Mock `bookingRepository.findByRef` to return a hit N times; requires exporting `generateUniqueRef`. |
| TC-110 prune-before-validate | API | API | Suspected defect: assert the oldest booking survives a failed POST. |
| TC-202 / 208 | API | API | Expectation corrected to 404 for DELETE (owner-scoped lookup), 403 for GET. |

## Defence in depth (critical rules at multiple layers)
- **Ownership / sandbox isolation:** TC-200 (E2E), 201, 202, 206, 208, 209, 111 (API).
- **Booking-ref prefix:** TC-102 (E2E), API response check, TC-408 (Unit).
- **FIFO limit of 9:** API (100, 101, 400, 401, 110); E2E only through the cleanup in TC-004.
- **Auth required:** TC-203 to 205 at API only, since the UI redirect is covered by the login flow.

## Anti-patterns found in existing tests (`tests/booking-management.spec.js`)
1. **Ice cream cone:** 6 of 6 tests are E2E; no API, component or unit tests exist.
2. **Locator priority violations:** `.locator('#login-btn')`, `#customer-email`, `.confirm-booking-btn`, `.booking-ref`, `#check-refund-btn`, `#confirm-dialog-yes`, `span.font-mono.font-bold` are ID/CSS selectors where `data-testid` exists (e.g. `booking-ref`, `check-refund-btn`, `confirm-dialog-yes`). Prefer `getByTestId`.
3. **Brittle `.first()` on lists** (lines 15, 29, 46, 130, 141, 210): with shared accounts and leftover data this may pick the wrong item; scope by the booking ref captured in the test.
4. **Hardcoded credentials and base URL** at the top of the spec instead of config/env.
5. **Shared account, serial tests** (`fullyParallel: false`): tests depend on clean state and TC-004 deletes every booking, so order matters. Add per-test setup via API.
6. **Validation and error codes are not tested at all** at the right layer; they are the largest block here (TC-3xx).

## Tooling prerequisites
- **API:** none; use Playwright `request` with a token from `POST /api/auth/login`. Put in `tests/api/`.
- **Component:** add Vitest or Jest + React Testing Library in `frontend/` (mock `useBooking`, `useBookings`, `useCancelBooking`; use fake timers).
- **Unit:** add Jest in `backend/`; export `generateUniqueRef`/`randomRef` (or move to `utils/`) so they are testable.
- If Component/Unit tooling is not wanted, fall back: run Component scenarios as Playwright tests with `page.route()` mocks and `page.clock` for the spinner, tagged `@component`.

## Suggested implementation order
1. API: TC-201 to 205, 302 to 307, 309 to 313, 100/101/400/401, 110 (highest bug yield, no new tooling).
2. Fix locators in the existing E2E spec; add TC-008, 103, 200.
3. Component (or mocked Playwright) tests for refund and states.
4. Unit tests after exporting the ref helpers.
