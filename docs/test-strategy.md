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

---

# EventHub — Test Strategy: Book an Event

Generated: 2026-12-29
Input: `docs/test-scenarios.md`, "Book an Event" section (27 scenarios: TC-010–015, TC-113–116, TC-210–212, TC-316–319, TC-412–416, TC-514–518). Consumed by `/generate-tests`.

## Current state
- `tests/booking-management.spec.js` already has a `bookEvent(page)` helper that drives the full golden path (events list → Book Now → fill form → Confirm Booking → read `.booking-ref`). It is reused by several existing tests but has no dedicated assertion test of its own and books whatever event happens to be first (usually static).
- No dynamic-event-creation helper exists in `tests/` yet (no spec drives `/admin/events`), so any scenario needing a *user-created* event (TC-012) has no reusable setup today.
- Same tooling gap as the Booking Management strategy: no API test file, no Vitest/RTL for Component, no Jest for Unit. See "Tooling prerequisites" above — it applies unchanged here.
- `BookingForm` in `frontend/app/events/[id]/page.tsx` holds nearly all of the client-side rules for this feature (`maxQty`, `validate()`, `soldOut`) in one function component, so Component-layer coverage needs only that one file mocked with different `event` props.

## Distribution

| Layer | Count | Share | Focus | Run time |
|---|---|---|---|---|
| E2E | 1 (covers 3 scenarios) | 4% | Golden path: browse → book → confirmation → seat count reflected | ~5–8 s |
| Component | 13 | 48% | `BookingForm` quantity caps, validation, sold-out, loading/error/success states, badge colors | < 1 s each |
| API | 11 | 41% | Seat math, ownership, auth, server-side price, validation bypass, race condition | ~0.3–1 s each |
| Unit | 0 | 0% | No pure, I/O-free logic specific to booking creation beyond what's already covered (ref generation) in the Booking Management strategy | — |
| **Total** | **27 scenarios / ~25 tests** | 100% | | |

Shape: still bottom-heavy (API + Component = 89%), with one E2E anchoring the journey — consistent with the Booking Management pyramid above.

## E2E layer (1 test covers 3 scenarios)
Source under test: `frontend/app/events/[id]/page.tsx` (`BookingForm`, `BookingConfirmation`), `frontend/app/events/page.tsx`, full stack

| ID | Scenario | Note |
|---|---|---|
| TC-010 | Book an event end-to-end from the events list | New standalone test; extend existing `bookEvent()` pattern with an explicit assertion block instead of only using it as a helper |
| TC-011 | Book a static (seeded) event successfully | Merged into TC-010 — `bookEvent()` already picks the first bookable card, which is a static event in the seeded dataset; no separate test needed |
| TC-014 | Available seats decrease immediately after booking confirmation | Merged into TC-010 as an added assertion: re-visit the event detail page after booking and diff `availableSeats` — proves both the seat math *and* the React Query cache invalidation in one pass |

## API layer (11)
Source under test: `routes/bookingRoutes.js`, `validators/bookingValidator.js`, `services/bookingService.js`, `services/eventService.js` (`withPersonalSeats`), `repositories/eventRepository.js` (`findById`, `decrementSeats`), `repositories/bookingRepository.js` (`getBookedQuantitiesForEvents`)

| ID | Scenario |
|---|---|
| TC-012 | Book own dynamic (user-created) event successfully |
| TC-015 | Create booking via API directly (happy path) |
| TC-114 | Server recomputes total price — client cannot tamper with it |
| TC-115 | Same static event booked by two different users tracks seats independently |
| TC-116 | Booking exactly the last available seat succeeds and seats become 0 |
| TC-210 | Booking requires authentication |
| TC-211 | Cannot book another user's private dynamic event |
| TC-316 | Requesting more seats than available (beyond zero) returns 400 with the real count |
| TC-319 | Booking an event whose date has already passed is not blocked |
| TC-413 | Bypassing the UI cap via direct API call still gets rejected |
| TC-416 | Two near-simultaneous bookings for the last remaining seat — only one succeeds |

## Component layer (13)
Source under test: `BookingForm` function component in `frontend/app/events/[id]/page.tsx` (quantity state, `validate()`, `soldOut`, price summary, submit handler wired to `useCreateBooking`)

| ID | Scenario |
|---|---|
| TC-013 | Price summary updates live as quantity changes |
| TC-113 | Quantity selector is capped at `min(10, availableSeats)` |
| TC-212 | Customer name field does not allow stored XSS |
| TC-317 | Sold-out event blocks booking in the UI |
| TC-318 | Client-side validation blocks submission with empty required fields |
| TC-412 | Attempting one more ticket than available is blocked client-side |
| TC-414 | High-capacity event still caps UI quantity at 10, not `availableSeats` |
| TC-415 | Decrement button is disabled at quantity 1 |
| TC-514 | Confirm button enters loading state while the booking request is in flight |
| TC-515 | Confirmation card fully replaces the booking form on success |
| TC-516 | Booking error (e.g., insufficient seats) surfaces as a toast, form stays editable |
| TC-517 | Available-seats badge color reflects urgency thresholds |
| TC-518 | Ticket count and price summary stay in sync while adjusting quantity |

## Unit layer (0)
No new unit-level candidates. Price (`event.price × quantity`) and seat math (`totalSeats - sum(bookings)`) are computed inline inside DB-touching service/repository methods (`bookingService.createBooking`, `eventService.withPersonalSeats`), same constraint noted in the Booking Management strategy's Unit section — nothing here is a standalone pure function worth extracting purely for this feature.

## Decision rationale (contested assignments)

| Scenario | Scenario doc said | Assigned | Why |
|---|---|---|---|
| TC-011 static event booking | Happy Path (implied E2E) | Merged into TC-010 | The golden-path helper already books whichever event is first and bookable, which is static in seeded data today. A second, near-identical E2E test would duplicate >90% of TC-010's steps for near-zero extra confidence. |
| TC-012 book own dynamic event | E2E | API | The *novel* part — per-user computed `availableSeats` on a dynamic event — is already exercised purely through `getBookedQuantitiesForEvents`/`withPersonalSeats`, neither of which cares whether the booking came from a browser or a script. Driving it through the UI would also require a new admin-event-creation helper that doesn't exist yet; creating the event and booking it both via API is faster and just as conclusive. |
| TC-013, 518 live price/ticket-count sync | Component / E2E | Component | Pure `useState` + arithmetic inside `BookingForm`; no network round trip needed to prove the math updates on click. |
| TC-014 seats decrease immediately | Happy Path (implied standalone E2E) | Folded into TC-010 | This is really two claims bundled together: (a) the seat count is actually decremented — already proven at API by TC-116/existing TC-108 — and (b) the UI reflects it without a manual refresh, i.e. `useCreateBooking`'s `invalidateQueries(['events'])` fires. (b) is cheapest to prove as one extra assertion inside the existing golden-path E2E rather than a new isolated test. |
| TC-113, 412, 414 quantity cap vs. `availableSeats` | Component / Edge Case | Component | `maxQty = Math.min(10, event.availableSeats)` is pure render logic driven entirely by the `event` prop; three different seat counts (4, "no seats left", 40000) can be asserted by mounting the form with three different props, no backend or real seat depletion required. |
| TC-114 server recomputes total price | Business Rule (API suggested) | API | The validator doesn't even define a `totalPrice` input field, so there's nothing to "tamper" with client-side — the test is really asserting the server ignores any extra body field and always computes `event.price × quantity` itself. Worth one API assertion; not worth a UI test since the UI never sends `totalPrice`. |
| TC-115 per-user seat isolation on static event | Business Rule | API | Requires two real authenticated users and the real `getBookedQuantitiesForEvents` aggregation against actual rows — can't be faked at Component level without re-implementing the repository query, and doesn't touch any UI concern. |
| TC-116 last-seat boundary | Business Rule / Edge Case | API | Needs a real event at `availableSeats: 1` and a real booking to drop it to 0; the UI's "SOLD OUT" rendering for that same state is already independently covered by TC-317 (Component), so the boundary itself only needs proving server-side. |
| TC-212 XSS in customer name | Security | Component | React escapes all text content by default — this test isn't probing the booking service, it's confirming `BookingConfirmation`/`BookingCard` never pass the name through `dangerouslySetInnerHTML`. Rendering the component with a malicious string and asserting no `<script>` element exists is faster and equally conclusive versus a full E2E round trip. |
| TC-316 insufficient seats, non-zero remainder | Negative | API | Same code path and layer as the existing TC-302 (seats = 0); this scenario only varies the remaining count to confirm the message reports the *actual* number, not just a boolean. Grouped with TC-302 as one parametrized API test, not a new E2E case. |
| TC-317 sold-out blocks booking | Negative (UI-flavored) | Component | `soldOut = event.availableSeats === 0` only changes button text/disabled state — a prop-driven render assertion, no need to actually deplete a real event's seats through the UI. |
| TC-318 empty-field client validation | Negative | Component | `validate()` runs synchronously before any network call; asserting the three inline error messages appear and `createBooking` mutation never fires only needs the rendered form, not a live API. |
| TC-319 past-dated event bookable (gap) | Negative | API | Flagged as a potential defect, not a hard requirement — confirm server behavior directly via POST rather than routing through a UI that has no date-aware guard either; keeps the regression test fast if/when this gets fixed. |
| TC-412, 414 UI quantity ceilings | Edge Case | Component | Same rationale as TC-113 — pure prop-driven render logic, parametrize one Component test across seat counts (4, 0, 40000) instead of three separate E2E bookings. |
| TC-413 bypass UI cap via raw API call | Edge Case | API | By definition this scenario skips the UI entirely, so it can only be an API test; it's the server-side counterpart to TC-113/412/414 and exists specifically to prove the UI cap isn't the only guard. |
| TC-415 decrement disabled at 1 | Edge Case | Component | `disabled={form.quantity <= 1}` is local state, no booking needs to exist. |
| TC-416 race condition on the last seat | Edge Case | API | Needs two near-simultaneous requests against real DB state (`Promise.all` of two `POST /api/bookings`) to meaningfully exercise the lack of row-level locking in `createBooking`; cannot be simulated at Component or Unit level. Flag as potentially flaky — assert the *outcome* (exactly one 2xx, one 400, final seats = 0, never negative) rather than exact ordering. |
| TC-514, 515, 516 loading/success/error states | UI State | Component | Same rationale as the Booking Management strategy's TC-500/502/507/512/513: transient or mocked-failure states are unreliable to trigger for real and are cheap to mock at the component boundary (`isPending`, `onSuccess`, `onError` on `useCreateBooking`). |
| TC-517 seat badge color thresholds | UI State | Component | Three pure conditional CSS classes (`=== 0`, `<= 10`, else) in `MetaItem`; parametrize one test across three `availableSeats` props. |

## Defence in depth (critical rules at multiple layers)
- **Seat availability enforcement:** API (TC-116, 316, 413, 416) + Component (TC-113, 317, 412, 414 — the UI-side guard) + one E2E (TC-010/014 — proves the two layers agree in a real run).
- **Server is the source of truth for price and seat caps, not the client:** TC-114 and TC-413 explicitly bypass the UI to prove the API doesn't trust it; paired with the Component tests (TC-113, 114-adjacent TC-013) that prove the UI *also* guides the user correctly in the common case.
- **Cross-user / ownership isolation for booking creation:** TC-211 (API) is the Book-an-Event counterpart to the Booking Management strategy's TC-201/202/206/208/209 — same `findById` ownership filter, different endpoint.
- **Golden path wiring (UI ↔ API ↔ cache):** only proven once, at TC-010, deliberately — everything it touches (seat math, price math, validation, ref format) already has dedicated, cheaper tests elsewhere; TC-010's job is to catch integration/wiring regressions, not to re-verify business rules.

## Anti-patterns found / to avoid when generating these tests
1. **Don't clone the golden path for every event type.** TC-011 (static) and TC-012 (dynamic) are tempting to write as copy-pasted E2E tests of TC-010 — resist it; TC-011 adds nothing TC-010 doesn't already cover, and TC-012's interesting part is API-only (see rationale above).
2. **Don't prove seat math twice at the same layer.** TC-116 (last seat) and TC-316/413 (over-booking) all exercise the identical `InsufficientSeatsError`/decrement path in `bookingService.createBooking` — write them as one parametrized API test (seats remaining: 0, 1, 3) rather than three separate spec files.
3. **Don't drive quantity-cap scenarios through real seat depletion.** TC-113/412/414 only need an `event` prop with a chosen `availableSeats`; booking down a real event 40 times to test the UI cap at a huge-capacity event (TC-414) would be absurd and slow.
4. **The project still has zero API or Component test files** (same gap flagged in the Booking Management strategy) — this is the first feature where that gap directly blocks 24 of 27 scenarios (11 API + 13 Component) from being automated at their intended layer today.

## Tooling prerequisites
Unchanged from the Booking Management strategy above — API tests can start immediately with Playwright's `request` fixture; Component tests need Vitest/Jest + React Testing Library in `frontend/` (or the documented Playwright+`page.route()`+prop-mocking fallback) before TC-013, 113, 212, 317, 318, 412, 414, 415, 514–518 can be written as true component tests instead of full E2E.

## Suggested implementation order
1. API: TC-114, 116, 316, 413 (seat/price math — reuses patterns from the existing FIFO/insufficient-seats API tests once that suite exists).
2. API: TC-210, 211 (auth/ownership — same shape as existing TC-203–206).
3. API: TC-012, 015, 115, 319 (round out the Book-an-Event API surface).
4. E2E: add the one new assertion block to `bookEvent()`'s caller for TC-010 (seat-count diff), covering 010/011/014.
5. API: TC-416 (race condition) last — highest setup cost, most likely to need retries/flake-handling.
6. Component layer once tooling lands: TC-113, 412, 414, 415 (quantity caps) → TC-317, 318 (sold-out/validation) → TC-514–518 (async states) → TC-013, 518 (price sync) → TC-212 (XSS).
