# EventHub — Booking Management Test Scenarios

Generated: 2026-03-06
Scope: Booking Management (Flow 4 — View, Cancel, Clear, Refund Eligibility); extended 2026-12-29 with Book an Event (Flow 3 — Create a Booking)

---

## Happy Path

### TC-001: View bookings list with existing bookings
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; user has at least one confirmed booking
**Steps**:
1. Navigate to `/bookings`
2. Observe the list of booking cards rendered
**Expected Results**: Each booking card displays booking reference, event name, quantity, total price, and "View Details" link
**Business Rule**: Flow 4 — Manage Bookings
**Suggested Layer**: E2E

---

### TC-002: View single booking detail page
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; user has at least one confirmed booking
**Steps**:
1. Navigate to `/bookings`
2. Click "View Details" on any booking card
3. Observe the booking detail page at `/bookings/:id`
**Expected Results**: Page shows event details (title, date, venue, city, category), customer details (name, email, phone), payment summary (quantity, price per ticket, total paid), booking reference in breadcrumb and header, booking ID, and "Check eligibility for refund?" link
**Business Rule**: Booking model fields; Flow 4
**Suggested Layer**: E2E

---

### TC-003: Cancel a single booking from the detail page
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; user has at least one confirmed booking
**Steps**:
1. Navigate to `/bookings/:id`
2. Click "Cancel Booking" button
3. Confirm in the dialog by clicking "Yes, cancel it"
4. Observe redirect and bookings list
**Expected Results**: Success toast "Booking cancelled successfully" appears; user is redirected to `/bookings`; cancelled booking no longer appears in the list
**Business Rule**: Booking cancellation deletes the record; seats released for dynamic events
**Suggested Layer**: E2E

---

### TC-004: Clear all bookings from the bookings list page
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; user has at least one booking
**Steps**:
1. Navigate to `/bookings`
2. Click "Clear all bookings" link
3. Confirm the browser confirm dialog
4. Observe the page after clearing
**Expected Results**: All bookings are removed; page shows empty state "No bookings yet" with "Browse Events" button
**Business Rule**: `DELETE /api/bookings` clears all user bookings; `clearAllBookings` service method
**Suggested Layer**: E2E

---

### TC-005: Navigate back to bookings list from detail page
**Category**: Happy Path
**Priority**: P2
**Preconditions**: User is on a booking detail page
**Steps**:
1. Click "← Back to My Bookings" button at bottom of detail page
**Expected Results**: User is navigated to `/bookings`
**Business Rule**: UI navigation flow
**Suggested Layer**: E2E

---

### TC-006: Navigate to bookings via "View My Bookings" after completing a booking
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User just completed a booking (confirmation card shown)
**Steps**:
1. After booking confirmation, click "View My Bookings" link
2. Observe the bookings page
**Expected Results**: User lands on `/bookings` and the newly created booking appears in the list
**Business Rule**: Flow 3 → Flow 4 navigation
**Suggested Layer**: E2E

---

### TC-007: Lookup booking by reference via API
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User is authenticated; user has a booking with known `bookingRef`
**Steps**:
1. Send `GET /api/bookings/ref/:ref` with valid JWT and own booking ref
**Expected Results**: 200 response with full booking data including nested event
**Business Rule**: `GET /api/bookings/ref/:ref` endpoint
**Suggested Layer**: API

---

## Business Rules

### TC-100: FIFO pruning — 10th booking replaces oldest booking from a different event
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User has exactly 9 bookings (all for different events); user has JWT token
**Steps**:
1. Note the oldest booking ID
2. Create a new booking (10th) for a different event via `POST /api/bookings`
3. Retrieve all user bookings
**Expected Results**: Total booking count remains 9; the oldest booking is deleted; the new booking is present
**Business Rule**: Max 9 bookings per user; FIFO pruning prefers deleting from a different event
**Suggested Layer**: API

---

### TC-101: FIFO pruning — same-event fallback permanently burns a seat
**Category**: Business Rule
**Priority**: P1
**Preconditions**: User has exactly 9 bookings all for the SAME event; enough seats remain
**Steps**:
1. Create a 10th booking for the same event
2. Retrieve the event's available seats
**Expected Results**: Oldest booking is deleted; new booking is created; `availableSeats` decremented by the new booking's quantity (seat permanently burned via `decrementSeats`)
**Business Rule**: `sameEventFallback` path in `bookingService.createBooking`
**Suggested Layer**: API

---

### TC-102: Booking reference first character matches event title first character
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User is logged in; event with known title exists (e.g., "Tech Conference Bangalore")
**Steps**:
1. Book the event
2. Read the `bookingRef` from the confirmation card or API response
**Expected Results**: `bookingRef` starts with the uppercase first character of the event title (e.g., "T-XXXXXX" for "Tech Conference")
**Business Rule**: `randomRef` function: prefix = `eventTitle[0].toUpperCase()`; Rule 7
**Suggested Layer**: E2E / API

---

### TC-103: Refund eligibility — single ticket booking is eligible
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User has a booking with quantity = 1
**Steps**:
1. Navigate to `/bookings/:id` for the single-ticket booking
2. Click "Check eligibility for refund?"
3. Wait for spinner to disappear (4 seconds)
4. Read the refund result
**Expected Results**: `#refund-result` shows green "Eligible for refund. Single-ticket bookings qualify for a full refund."
**Business Rule**: Rule 8 — quantity === 1 → eligible
**Suggested Layer**: E2E

---

### TC-104: Refund eligibility — multi-ticket booking is NOT eligible
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User has a booking with quantity > 1 (e.g., 3 tickets)
**Steps**:
1. Navigate to `/bookings/:id` for the multi-ticket booking
2. Click "Check eligibility for refund?"
3. Wait for spinner to disappear (4 seconds)
4. Read the refund result
**Expected Results**: `#refund-result` shows red "Not eligible for refund. Group bookings (3 tickets) are non-refundable." with correct quantity displayed
**Business Rule**: Rule 8 — quantity > 1 → not eligible
**Suggested Layer**: E2E

---

### TC-105: Refund eligibility spinner shows for approximately 4 seconds
**Category**: Business Rule
**Priority**: P1
**Preconditions**: User is on a booking detail page
**Steps**:
1. Click "Check eligibility for refund?"
2. Immediately check for spinner
3. Observe when spinner disappears and result appears
**Expected Results**: `#refund-spinner` is visible immediately after clicking; spinner disappears and `#refund-result` appears after ~4 seconds
**Business Rule**: Rule 8 — `setTimeout(..., 4000)` in `RefundEligibility` component
**Suggested Layer**: E2E / Component

---

### TC-106: Total price is calculated as price × quantity
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User books an event with known price
**Steps**:
1. Book an event (e.g., price $1499, quantity 3)
2. View the booking detail page
**Expected Results**: "Total Paid" shows $4,497 (1499 × 3); `totalPrice` in API response equals `event.price × quantity`
**Business Rule**: Rule 9 — `totalPrice = event.price × quantity`
**Suggested Layer**: E2E / API

---

### TC-107: Bookings page shows max 10 bookings per page (pagination)
**Category**: Business Rule
**Priority**: P1
**Preconditions**: User has more than 10 bookings visible in DB (unlikely with limit 9, but relevant for API pagination param)
**Steps**:
1. Send `GET /api/bookings?page=1&limit=10`
**Expected Results**: Response includes `pagination.limit = 10`, `pagination.totalPages`, and `data` array with at most 10 items
**Business Rule**: Rule 4 — max 9 bookings per user; API default limit = 10
**Suggested Layer**: API

---

### TC-108: Cancelling a booking releases seat count for dynamic events (computed)
**Category**: Business Rule
**Priority**: P1
**Preconditions**: User has a dynamic (user-created) event with a booking
**Steps**:
1. Note the current available seats for the event (computed: totalSeats - booked quantities)
2. Cancel the booking for that event
3. Re-fetch the event detail
**Expected Results**: Available seats increase by the cancelled booking's quantity
**Business Rule**: Rule 6 — dynamic events compute seats as `totalSeats - sum(user's booking quantities)`; cancellation removes the booking record
**Suggested Layer**: API / E2E

---

### TC-109: Bookings list shows "Clear all bookings" button whenever bookings exist
**Category**: Business Rule
**Priority**: P2
**Preconditions**: User has at least one booking
**Steps**:
1. Navigate to `/bookings`
2. Look for "Clear all bookings" link
**Expected Results**: "Clear all bookings" link is visible in the top-right of the page header
**Business Rule**: Flow 4 — UI always shows clear option when bookings exist
**Suggested Layer**: E2E / Component

---

## Security

### TC-200: Cross-user booking access returns "Access Denied" (UI)
**Category**: Security
**Priority**: P0
**Preconditions**: Two test accounts exist (rahulshetty1@gmail.com and rahulshetty1@yahoo.com); User A has a booking
**Steps**:
1. Log in as User A, create a booking, note the booking ID
2. Log out (clear localStorage JWT)
3. Log in as User B
4. Navigate to `/bookings/:userA_booking_id`
**Expected Results**: Page shows "Access Denied" title and "You are not authorized to view this booking." description
**Business Rule**: Rule 2 — cross-user access returns 403; frontend renders "Access Denied" on 403 response
**Suggested Layer**: E2E

---

### TC-201: Cross-user booking access returns 403 via API
**Category**: Security
**Priority**: P0
**Preconditions**: User A has a booking; User B has a valid JWT
**Steps**:
1. Send `GET /api/bookings/:userA_booking_id` with User B's JWT
**Expected Results**: HTTP 403; response body contains "You are not authorized to view this booking"
**Business Rule**: `bookingService.getBookingById` — `booking.userId !== userId` → ForbiddenError
**Suggested Layer**: API

---

### TC-202: Cross-user booking cancellation is rejected (404) via API
**Category**: Security
**Priority**: P0
**Preconditions**: User A has a booking; User B has a valid JWT
**Steps**:
1. Send `DELETE /api/bookings/:userA_booking_id` with User B's JWT
**Expected Results**: HTTP 404 ("Booking with id X not found"); booking is NOT deleted. (Revised 2026-12-18: `cancelBooking` looks up with `findById(id, userId)`, which already filters by owner, so the 403 branch is unreachable and existence is hidden. Contrast with GET, which returns 403.)
**Business Rule**: `bookingService.cancelBooking` — owner-scoped lookup returns null → NotFoundError
**Suggested Layer**: API

---

### TC-203: Unauthenticated access to bookings list returns 401
**Category**: Security
**Priority**: P0
**Preconditions**: No valid JWT
**Steps**:
1. Send `GET /api/bookings` without Authorization header
**Expected Results**: HTTP 401; "Unauthorized" error message
**Business Rule**: Auth middleware on all `/api/bookings` routes
**Suggested Layer**: API

---

### TC-204: Unauthenticated access to booking detail returns 401
**Category**: Security
**Priority**: P0
**Preconditions**: No valid JWT
**Steps**:
1. Send `GET /api/bookings/:id` without Authorization header
**Expected Results**: HTTP 401; "Unauthorized" error message
**Business Rule**: Auth middleware
**Suggested Layer**: API

---

### TC-205: Unauthenticated DELETE /api/bookings returns 401
**Category**: Security
**Priority**: P0
**Preconditions**: No valid JWT
**Steps**:
1. Send `DELETE /api/bookings` without Authorization header
**Expected Results**: HTTP 401
**Business Rule**: Auth middleware; `clearAllBookings` requires authenticated user
**Suggested Layer**: API

---

### TC-206: Cross-user booking lookup by ref returns 403
**Category**: Security
**Priority**: P1
**Preconditions**: User A has a booking with known ref; User B has a valid JWT
**Steps**:
1. Send `GET /api/bookings/ref/:userA_ref` with User B's JWT
**Expected Results**: HTTP 403; "You do not own this booking"
**Business Rule**: `bookingService.getBookingByRef` — ownership check
**Suggested Layer**: API

---

## Negative / Error

### TC-300: Navigate to non-existent booking ID shows "Booking not found"
**Category**: Negative
**Priority**: P1
**Preconditions**: User is logged in
**Steps**:
1. Navigate to `/bookings/99999` (ID that does not exist)
**Expected Results**: Page shows "Booking not found" and "This booking doesn't exist or may have been cancelled." with "View My Bookings" button
**Business Rule**: `bookingService.getBookingById` throws NotFoundError → API returns 404; frontend renders not-found empty state
**Suggested Layer**: E2E

---

### TC-301: GET /api/bookings/:id with non-existent ID returns 404
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Send `GET /api/bookings/99999` with valid JWT
**Expected Results**: HTTP 404; error message "Booking with id 99999 not found"
**Business Rule**: `bookingService.getBookingById` — NotFoundError
**Suggested Layer**: API

---

### TC-302: Create booking with insufficient seats returns 400
**Category**: Negative
**Priority**: P0
**Preconditions**: User is authenticated; event has 0 personal available seats (all booked by this user)
**Steps**:
1. Send `POST /api/bookings` with `quantity: 1` for a fully-booked event
**Expected Results**: HTTP 400; "Only 0 seat(s) available, but 1 requested"
**Business Rule**: `bookingService.createBooking` — `InsufficientSeatsError` when `personalAvailable < quantity`
**Suggested Layer**: API

---

### TC-303: Create booking for non-existent event returns 404
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Send `POST /api/bookings` with `eventId: 99999`
**Expected Results**: HTTP 404; "Event with id 99999 not found"
**Business Rule**: `bookingService.createBooking` — event lookup fails → NotFoundError
**Suggested Layer**: API

---

### TC-304: Create booking with missing required fields returns 400
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Send `POST /api/bookings` with missing `customerName`, `customerEmail`, or `customerPhone`
**Expected Results**: HTTP 400; validation error message listing missing fields
**Business Rule**: Input validators on the bookings route
**Suggested Layer**: API

---

### TC-305: Create booking with quantity = 0 or negative returns 400
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Send `POST /api/bookings` with `quantity: 0`
2. Send `POST /api/bookings` with `quantity: -1`
**Expected Results**: HTTP 400; validation error for both cases
**Business Rule**: quantity must be 1–10 per booking model
**Suggested Layer**: API

---

### TC-306: Create booking with quantity > 10 returns 400
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Send `POST /api/bookings` with `quantity: 11`
**Expected Results**: HTTP 400; validation error
**Business Rule**: quantity must be 1–10
**Suggested Layer**: API

---

### TC-307: Cancel a booking that has already been cancelled returns 404
**Category**: Negative
**Priority**: P1
**Preconditions**: User is authenticated; a booking exists
**Steps**:
1. Delete the booking via `DELETE /api/bookings/:id`
2. Attempt to delete the same booking again
**Expected Results**: HTTP 404; "Booking with id X not found"
**Business Rule**: `cancelBooking` uses `bookingRepository.findById` — not found after deletion
**Suggested Layer**: API

---

### TC-308: Bookings page shows error state when server is unreachable
**Category**: Negative
**Priority**: P2
**Preconditions**: Backend server is down or returns 500
**Steps**:
1. Navigate to `/bookings` with backend unavailable
**Expected Results**: Error empty state renders: "Couldn't load bookings", "Failed to connect to the server. Please try again.", and a "Retry" button
**Business Rule**: `isError` branch in `BookingsContent` component
**Suggested Layer**: Component / E2E

---

## Edge Cases

### TC-400: Exactly 9 bookings — adding a 10th prunes oldest from a DIFFERENT event (preferred)
**Category**: Edge Case
**Priority**: P0
**Preconditions**: User has exactly 9 bookings across multiple events
**Steps**:
1. Note the ID of the oldest booking (different event from the new booking's event)
2. Create a new (10th) booking for Event X
3. Check the bookings list
**Expected Results**: Count stays at 9; oldest booking (different event) is gone; new booking is present
**Business Rule**: `findOldestUserBookingExcludingEvent` preferential pruning in `bookingService.createBooking`
**Suggested Layer**: API

---

### TC-401: Exactly 9 bookings all from same event — 10th triggers same-event fallback and burns seat
**Category**: Edge Case
**Priority**: P1
**Preconditions**: User has 9 bookings all for Event X
**Steps**:
1. Create a new booking for Event X (10th)
2. Re-fetch Event X's available seats
**Expected Results**: Oldest booking removed; new booking created; `availableSeats` is permanently decremented by the new quantity (seat burned via `eventRepository.decrementSeats`)
**Business Rule**: `sameEventFallback = true` → `decrementSeats` called in `bookingService.createBooking`
**Suggested Layer**: API

---

### TC-402: Booking with quantity = 1 (minimum) — full happy path
**Category**: Edge Case
**Priority**: P1
**Preconditions**: User is logged in; event has available seats
**Steps**:
1. Navigate to event detail page
2. Leave quantity at 1 (default minimum)
3. Fill customer form and confirm booking
**Expected Results**: Booking created with `quantity: 1`; `totalPrice = price × 1`; booking ref generated
**Business Rule**: quantity boundary: 1 is minimum
**Suggested Layer**: E2E

---

### TC-403: Booking with quantity = 10 (maximum)
**Category**: Edge Case
**Priority**: P1
**Preconditions**: User is logged in; event has >= 10 available seats
**Steps**:
1. Navigate to event detail; click "+" 9 times to reach quantity 10
2. Fill form and confirm booking
**Expected Results**: Booking created with `quantity: 10`; `totalPrice = price × 10`; increment button disabled at 10
**Business Rule**: quantity boundary: 10 is maximum; UI should prevent going above 10
**Suggested Layer**: E2E

---

### TC-404: Refund eligibility boundary — quantity = 2 is NOT eligible (just above threshold)
**Category**: Edge Case
**Priority**: P1
**Preconditions**: User has a booking with quantity = 2
**Steps**:
1. Navigate to booking detail
2. Click "Check eligibility for refund?"
3. Wait 4 seconds
**Expected Results**: Result shows "Not eligible for refund. Group bookings (2 tickets) are non-refundable."
**Business Rule**: Rule 8 — threshold is quantity === 1; quantity = 2 is the first ineligible value
**Suggested Layer**: E2E

---

### TC-405: Booking reference uniqueness — collision retry mechanism
**Category**: Edge Case
**Priority**: P2
**Preconditions**: Many bookings exist with the same event title prefix (stress scenario)
**Steps**:
1. Create many bookings for events starting with the same letter
2. Verify each `bookingRef` is unique in DB
**Expected Results**: All booking references are unique; no duplicates; fallback timestamp-based ref used after 10 failed attempts
**Business Rule**: `generateUniqueRef` — up to 10 retries, then timestamp fallback
**Suggested Layer**: Unit

---

### TC-406: Clear all bookings when only one booking exists
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User has exactly 1 booking
**Steps**:
1. Navigate to `/bookings`
2. Click "Clear all bookings" and confirm
**Expected Results**: Booking is deleted; page shows empty state; `DELETE /api/bookings` returns `{ deleted: 1 }`
**Business Rule**: `clearAllBookings` — `deleteAllForUser` returns count of deleted records
**Suggested Layer**: E2E / API

---

### TC-407: Pagination on bookings list (API) — page 2 with partial results
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User has more than the default page limit of bookings visible in API
**Steps**:
1. Send `GET /api/bookings?page=2&limit=5`
**Expected Results**: Returns page 2 results; `pagination.page = 2`; `data` array contains at most 5 items
**Business Rule**: Pagination behavior in `bookingService.getBookings`
**Suggested Layer**: API

---

### TC-408: Event title starting with a number — booking ref prefix is uppercase of that character
**Category**: Edge Case
**Priority**: P2
**Preconditions**: An event exists whose title starts with a digit (e.g., "100 Days Festival")
**Steps**:
1. Book the event
2. Check the `bookingRef`
**Expected Results**: `bookingRef` starts with "1-XXXXXX" (digit is used as-is, `toUpperCase()` has no effect on digits)
**Business Rule**: `randomRef` — `prefix = (eventTitle?.[0] ?? 'E').toUpperCase()`
**Suggested Layer**: API / Unit

---

## UI State

### TC-500: Bookings list shows skeleton loading state while fetching
**Category**: UI State
**Priority**: P1
**Preconditions**: User navigates to `/bookings` (slow network or first load)
**Steps**:
1. Navigate to `/bookings` with throttled network
2. Observe the page before data loads
**Expected Results**: 5 `BookingCardSkeleton` placeholders are shown while `isLoading = true`; no real booking data yet
**Business Rule**: `isLoading` branch in `BookingsContent`
**Suggested Layer**: Component / E2E

---

### TC-501: Bookings list shows empty state when user has no bookings
**Category**: UI State
**Priority**: P1
**Preconditions**: User is logged in with zero bookings
**Steps**:
1. Navigate to `/bookings`
**Expected Results**: Empty state renders with "No bookings yet", "You haven't booked any events yet..." description, and "Browse Events" button linking to `/events`
**Business Rule**: `bookings.length === 0` branch in `BookingsContent`
**Suggested Layer**: E2E / Component

---

### TC-502: Booking detail page shows loading spinner while fetching
**Category**: UI State
**Priority**: P2
**Preconditions**: User navigates to `/bookings/:id` on slow network
**Steps**:
1. Navigate to `/bookings/:id` with throttled network
2. Observe the page before data loads
**Expected Results**: Full-screen spinner (`Spinner size="lg"`) is visible while `isLoading = true`
**Business Rule**: `isLoading` branch in `BookingDetailPage`
**Suggested Layer**: Component

---

### TC-503: Cancel booking confirmation dialog appears before deletion
**Category**: UI State
**Priority**: P0
**Preconditions**: User is on a booking detail page
**Steps**:
1. Click "Cancel Booking" button
2. Observe dialog
**Expected Results**: `ConfirmDialog` appears with title "Cancel this booking?", description mentioning the booking ref and seat count, "Yes, cancel it" and close buttons
**Business Rule**: Two-step confirmation prevents accidental cancellations
**Suggested Layer**: E2E / Component

---

### TC-504: Cancel booking dialog close without confirming does NOT cancel
**Category**: UI State
**Priority**: P1
**Preconditions**: User is on a booking detail page
**Steps**:
1. Click "Cancel Booking"
2. Click the close/dismiss button on the dialog (not "Yes, cancel it")
3. Observe booking status
**Expected Results**: Dialog closes; booking remains in the list; no API call made
**Business Rule**: `onClose` sets `confirm = false`; `handleCancel` only runs on confirm
**Suggested Layer**: E2E

---

### TC-505: Booking detail breadcrumb displays the booking reference
**Category**: UI State
**Priority**: P2
**Preconditions**: User navigates to a valid booking detail page
**Steps**:
1. Navigate to `/bookings/:id`
2. Observe the breadcrumb nav at the top
**Expected Results**: Breadcrumb shows "My Bookings / {bookingRef}" where bookingRef is in monospace font
**Business Rule**: Breadcrumb uses `booking.bookingRef`
**Suggested Layer**: E2E

---

### TC-506: Cancel booking success — toast and redirect
**Category**: UI State
**Priority**: P0
**Preconditions**: User confirms booking cancellation
**Steps**:
1. Confirm cancellation in the dialog
2. Observe page transition and notifications
**Expected Results**: Success toast "Booking cancelled successfully" appears; user is redirected to `/bookings`
**Business Rule**: `onSuccess` callback in `handleCancel`
**Suggested Layer**: E2E

---

### TC-507: "Clear all bookings" button shows "Clearing..." while in progress
**Category**: UI State
**Priority**: P2
**Preconditions**: User has bookings; network is slow
**Steps**:
1. Click "Clear all bookings" and confirm dialog
2. Observe the button state while request is in flight
**Expected Results**: Button text changes to "Clearing…" and is disabled (`disabled:opacity-50`) during the API call
**Business Rule**: `clearing` state variable in `BookingsContent`
**Suggested Layer**: Component / E2E

---

### TC-508: Refund eligibility — "Check eligibility" button hidden after result shown
**Category**: UI State
**Priority**: P2
**Preconditions**: User is on a booking detail page in idle refund state
**Steps**:
1. Click "Check eligibility for refund?"
2. Wait for result to appear
**Expected Results**: After status transitions from "idle" → "checking" → "eligible/ineligible", the initial button is no longer visible; spinner replaces it during check; result card replaces spinner after 4 seconds
**Business Rule**: `RefundEligibility` component status state machine: idle → checking → eligible/ineligible
**Suggested Layer**: E2E / Component

---

### TC-509: Booking detail shows "Access Denied" state for 403 errors
**Category**: UI State
**Priority**: P0
**Preconditions**: Another user's booking ID is known
**Steps**:
1. Log in as User B
2. Navigate to `/bookings/:userA_booking_id`
3. Observe the rendered state
**Expected Results**: `EmptyState` with title "Access Denied" and description "You are not authorized to view this booking." renders (not "Booking not found")
**Business Rule**: Frontend checks `error.status === 403` to differentiate Access Denied vs Not Found
**Suggested Layer**: E2E

---

### TC-510: Bookings page pagination UI renders when total exceeds page size
**Category**: UI State
**Priority**: P2
**Preconditions**: API returns `pagination.totalPages > 1`
**Steps**:
1. Navigate to `/bookings` with enough bookings to trigger multi-page response
2. Observe pagination controls
**Expected Results**: `Pagination` component renders with correct `currentPage` and `totalPages`; clicking next page updates URL `?page=N` and loads next page of bookings
**Business Rule**: Pagination in `BookingsContent` driven by `pagination` from API response
**Suggested Layer**: E2E / Component

---

## Additions (2026-12-18 review against current code)

### TC-008: Cancel a booking directly from the list card
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User has at least 2 bookings
**Steps**:
1. Open `/bookings`
2. Click cancel on one booking card
3. Confirm in the dialog
**Expected Results**: Toast "Booking cancelled successfully"; only that card disappears; user stays on `/bookings` (the detail page redirects instead)
**Business Rule**: `BookingCard.handleCancel` vs detail page `handleCancel`
**Suggested Layer**: E2E

---

### TC-009: Booking list is ordered newest first
**Category**: Happy Path
**Priority**: P2
**Preconditions**: User creates bookings A, B, C in order
**Steps**:
1. Open `/bookings`
**Expected Results**: Order is C, B, A
**Business Rule**: `findAll` orderBy `createdAt desc`
**Suggested Layer**: E2E / API

---

### TC-110: Failed booking at the 9-booking limit still prunes the oldest booking
**Category**: Business Rule
**Priority**: P1
**Preconditions**: User has exactly 9 bookings
**Steps**:
1. Note the oldest booking
2. POST `/api/bookings` with quantity above available seats
3. GET `/api/bookings`
**Expected Results**: Request fails with 400, but the oldest booking may already be deleted because pruning runs BEFORE the event and seat checks in `createBooking`. Correct behaviour: no booking lost on a failed request; log as a defect if it is gone
**Business Rule**: `createBooking` order: prune → event lookup → seat check
**Suggested Layer**: API

---

### TC-111: Clear all removes only the current user's bookings
**Category**: Business Rule
**Priority**: P0
**Preconditions**: Users A and B each have bookings
**Steps**:
1. As A, `DELETE /api/bookings`
2. As B, `GET /api/bookings`
**Expected Results**: A's list is empty; B's bookings are untouched
**Business Rule**: `deleteAllForUser(userId)` scoping
**Suggested Layer**: API

---

### TC-112: Bookings list filters by eventId and status
**Category**: Business Rule
**Priority**: P2
**Preconditions**: User has bookings for two events
**Steps**:
1. GET `/api/bookings?eventId=<id>`
2. GET `?status=confirmed`
3. GET `?status=cancelled`
**Expected Results**: eventId returns only that event's bookings; confirmed returns all; cancelled returns none (status is always confirmed)
**Business Rule**: `bookingRepository.findAll` filters
**Suggested Layer**: API

---

### TC-208: Cross-user GET returns 403 while cross-user DELETE returns 404
**Category**: Security
**Priority**: P2
**Preconditions**: A has a booking; B authenticated
**Steps**:
1. B: `GET /api/bookings/:id`
2. B: `DELETE /api/bookings/:id`
**Expected Results**: 403 then 404 (documented inconsistency); booking intact
**Business Rule**: `getBookingById` vs `cancelBooking`
**Suggested Layer**: API

---

### TC-209: Bookings list never includes another user's bookings
**Category**: Security
**Priority**: P1
**Preconditions**: Two users with bookings
**Steps**:
1. As B, `GET /api/bookings`
2. Try A's ref via `/ref/:ref` as B
**Expected Results**: List has no A booking; ref lookup returns 403
**Business Rule**: Rule 2 sandbox isolation
**Suggested Layer**: API

---

### TC-309: Validation: customerName shorter than 2 characters
**Category**: Negative
**Priority**: P1
**Preconditions**: Authenticated
**Steps**:
1. POST `/api/bookings` with `customerName: "A"`
**Expected Results**: 400 "Validation failed", detail `Customer name must be at least 2 characters`; no booking created
**Business Rule**: `validateCreateBooking`
**Suggested Layer**: API

---

### TC-310: Validation: invalid email format
**Category**: Negative
**Priority**: P1
**Preconditions**: Authenticated
**Steps**:
1. POST with `customerEmail: "not-an-email"`
**Expected Results**: 400 `Customer email must be a valid email address`
**Business Rule**: `validateCreateBooking`
**Suggested Layer**: API

---

### TC-311: Validation: phone too short or containing letters
**Category**: Negative
**Priority**: P1
**Preconditions**: Authenticated
**Steps**:
1. POST with `customerPhone: "12345"`
2. POST with `"98765abcde"`
**Expected Results**: Both 400 (min 10 chars; only digits, +, -, spaces, parentheses)
**Business Rule**: `validateCreateBooking`
**Suggested Layer**: API

---

### TC-312: Validation: eventId missing, zero or non-numeric
**Category**: Negative
**Priority**: P2
**Preconditions**: Authenticated
**Steps**:
1. POST with no eventId, `0`, and `"abc"`
**Expected Results**: 400 with `Event ID is required` / `must be a positive integer`
**Business Rule**: `validateCreateBooking`
**Suggested Layer**: API

---

### TC-313: Validation: quantity non-numeric or decimal
**Category**: Negative
**Priority**: P2
**Preconditions**: Authenticated
**Steps**:
1. POST with `quantity: "two"` and `1.5`
**Expected Results**: 400 `Quantity must be an integer between 1 and 10`
**Business Rule**: `validateCreateBooking`
**Suggested Layer**: API

---

### TC-314: GET /api/bookings/:id with a non-numeric id
**Category**: Negative
**Priority**: P2
**Preconditions**: Authenticated
**Steps**:
1. GET `/api/bookings/abc`
**Expected Results**: Controlled 4xx error. A 500 or stack trace is a defect (`Number("abc")` is NaN in `findByIdOnly`)
**Business Rule**: Input handling in `bookingRepository`
**Suggested Layer**: API

---

### TC-315: Phone with allowed punctuation is accepted
**Category**: Negative
**Priority**: P3
**Preconditions**: Authenticated
**Steps**:
1. POST with `customerPhone: "+91 (98765)-43210"`
**Expected Results**: 201 created; phone stored as submitted
**Business Rule**: Phone regex
**Suggested Layer**: API

---

### TC-409: Pagination beyond the last page
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User has fewer bookings than one page
**Steps**:
1. GET `/api/bookings?page=5`
2. Open `/bookings?page=5`
**Expected Results**: API returns empty `data` with correct `totalPages`; UI shows "No bookings yet" although bookings exist on page 1 (UX gap)
**Business Rule**: `BookingsContent` empty-state logic
**Suggested Layer**: API / E2E

---

### TC-410: Clear all with zero bookings
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User has no bookings
**Steps**:
1. `DELETE /api/bookings`
**Expected Results**: 200 with `deleted: 0`; no error
**Business Rule**: `clearAllBookings`
**Suggested Layer**: API

---

### TC-411: Cancelling one of two same-event bookings restores only its seats
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User has two bookings of the same dynamic event
**Steps**:
1. Note available seats
2. Cancel one booking
**Expected Results**: Available seats rise by exactly that booking's quantity; the other booking is unaffected
**Business Rule**: Rule 6 computed availability
**Suggested Layer**: E2E / API

---

### TC-511: Clear all: dismissing the confirm dialog does nothing
**Category**: UI State
**Priority**: P1
**Preconditions**: User has bookings
**Steps**:
1. Click "Clear all bookings"
2. Dismiss the browser confirm
**Expected Results**: No request sent; bookings remain
**Business Rule**: `handleClearAll` confirm guard
**Suggested Layer**: E2E

---

### TC-512: Error state offers Retry
**Category**: UI State
**Priority**: P2
**Preconditions**: Bookings API mocked to fail
**Steps**:
1. Open `/bookings`
2. Remove the mock and click Retry
**Expected Results**: "Couldn't load bookings" with Retry; list loads after Retry
**Business Rule**: `isError` branch
**Suggested Layer**: E2E

---

### TC-513: Cancel failure shows error toast and closes dialog
**Category**: UI State
**Priority**: P2
**Preconditions**: Cancel request mocked to fail
**Steps**:
1. Open a booking detail
2. Cancel and confirm
**Expected Results**: Error toast; dialog closes; user stays on the detail page
**Business Rule**: `useCancelBooking` onError
**Suggested Layer**: E2E

---

# EventHub — Book an Event Test Scenarios

Generated: 2026-12-29
Scope: Book an Event (Flow 3 — event detail → quantity → customer form → confirm → confirmation card)

## Happy Path

### TC-010: Book an event end-to-end from the events list
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; at least one event has `availableSeats > 0`
**Steps**:
1. Navigate to `/events`
2. Click "Book Now" on an event card
3. On `/events/:id`, leave quantity at 1, fill Full Name, Email, Phone
4. Click "Confirm Booking"
**Expected Results**: Confirmation card renders with booking ref (`.booking-ref`), customer name, quantity, and total; "View My Bookings" and "Browse More Events" links appear
**Business Rule**: Flow 3 — Book an Event
**Suggested Layer**: E2E

---

### TC-011: Book a static (seeded) event successfully
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in; a static/featured event (e.g., "Tech Conference Bangalore") has available seats
**Steps**:
1. Navigate to the static event's detail page
2. Fill customer form, quantity = 1
3. Confirm booking
**Expected Results**: Booking succeeds; static event itself remains unmodified (immutable), only the user's computed `availableSeats` reflects the new booking
**Business Rule**: Rule 3 — static events immutable; Rule 6 — per-user computed seats
**Suggested Layer**: E2E

---

### TC-012: Book own dynamic (user-created) event successfully
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User is logged in and has created a dynamic event with available seats
**Steps**:
1. Navigate to the dynamic event's detail page
2. Fill customer form and confirm booking
**Expected Results**: Booking succeeds; event's `availableSeats` reflects `totalSeats - sum(user's booking quantities)`
**Business Rule**: Rule 6 — computed availability for dynamic events
**Suggested Layer**: E2E

---

### TC-013: Price summary updates live as quantity changes
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User is on an event detail page with price e.g. $299
**Steps**:
1. Click "+" to increase quantity from 1 to 3
2. Observe the price summary box
**Expected Results**: Line item shows "$299 × 3 tickets = $897"; Total row shows "$897"
**Business Rule**: Rule 9 — `totalPrice = event.price × quantity`, computed live in `BookingForm`
**Suggested Layer**: Component / E2E

---

### TC-014: Available seats decrease immediately after booking confirmation
**Category**: Happy Path
**Priority**: P0
**Preconditions**: Event has a known `availableSeats` count (e.g., 5)
**Steps**:
1. Book 2 tickets for the event
2. Re-navigate to the event detail page (or re-fetch via API)
**Expected Results**: `availableSeats` is now 3; React Query cache for `['events']` is invalidated so the UI reflects the new count without a manual refresh
**Business Rule**: Rule 1/6 — seat count reduces immediately on booking; `useCreateBooking` invalidates `['events']` and `['bookings']` queries
**Suggested Layer**: E2E

---

### TC-015: Create booking via API directly (happy path)
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User is authenticated; event exists with available seats
**Steps**:
1. Send `POST /api/bookings` with valid `eventId`, `customerName`, `customerEmail`, `customerPhone`, `quantity`
**Expected Results**: HTTP 201 (or 200) with `data` containing `bookingRef`, `totalPrice = event.price × quantity`, `status: "confirmed"`, nested `event`
**Business Rule**: `bookingService.createBooking`
**Suggested Layer**: API

---

## Business Rules

### TC-113: Quantity selector is capped at `min(10, availableSeats)`
**Category**: Business Rule
**Priority**: P0
**Preconditions**: Event has `availableSeats = 4`
**Steps**:
1. Open the event detail page
2. Click "+" repeatedly past 4
**Expected Results**: Quantity stops incrementing at 4 (not 10); "+" button becomes disabled; helper text reads "(max 4)"
**Business Rule**: `maxQty = Math.min(10, event.availableSeats)` in `BookingForm`
**Suggested Layer**: Component / E2E

---

### TC-114: Server recomputes total price — client cannot tamper with it
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User is authenticated; event price is known (e.g., $1499)
**Steps**:
1. Send `POST /api/bookings` with a valid `eventId`/`quantity` (no `totalPrice` field accepted by the API, or an arbitrary one if sent)
**Expected Results**: Stored `totalPrice` always equals `event.price × quantity` as computed server-side in `bookingService.createBooking`; any client-sent `totalPrice` is ignored
**Business Rule**: Rule 9 — total price always server-computed
**Suggested Layer**: API

---

### TC-115: Same static event booked by two different users tracks seats independently
**Category**: Business Rule
**Priority**: P1
**Preconditions**: Static event has `availableSeats = 100` in DB; Users A and B both authenticated
**Steps**:
1. User A books 2 tickets
2. User B books 3 tickets for the same static event
3. Each user re-fetches the event
**Expected Results**: User A sees `availableSeats = 98` (100 - 2 their own); User B sees `availableSeats = 97` (100 - 3 their own) — each user's view only subtracts their own bookings, not the other's
**Business Rule**: Rule 6 — per-user computed availability via `withPersonalSeats`/`getBookedQuantitiesForEvents`
**Suggested Layer**: API

---

### TC-116: Booking exactly the last available seat succeeds and seats become 0
**Category**: Business Rule
**Priority**: P0
**Preconditions**: Event has personal `availableSeats = 1`
**Steps**:
1. Book 1 ticket for the event
2. Re-fetch the event
**Expected Results**: Booking succeeds; computed `availableSeats` is now 0; UI shows "SOLD OUT"
**Business Rule**: Rule 6 — seat math; boundary where `personalAvailable === quantity`
**Suggested Layer**: API / E2E

---

## Security

### TC-210: Booking requires authentication
**Category**: Security
**Priority**: P0
**Preconditions**: No valid JWT
**Steps**:
1. Send `POST /api/bookings` without an `Authorization` header
**Expected Results**: HTTP 401; "Unauthorized"; no booking created
**Business Rule**: Auth middleware on `/api/bookings` routes
**Suggested Layer**: API

---

### TC-211: Cannot book another user's private dynamic event
**Category**: Security
**Priority**: P0
**Preconditions**: User A has a dynamic (non-static) event; User B is authenticated with a different account
**Steps**:
1. As User B, send `POST /api/bookings` with User A's dynamic `eventId`
**Expected Results**: HTTP 404 "Event with id X not found" (not 403) — `eventRepository.findById` only matches `isStatic: true OR userId: <requester>`, so another user's private event is indistinguishable from non-existent
**Business Rule**: Rule 2 — sandbox isolation; `eventRepository.findById` ownership filter
**Suggested Layer**: API

---

### TC-212: Customer name field does not allow stored XSS
**Category**: Security
**Priority**: P1
**Preconditions**: User is authenticated
**Steps**:
1. Book an event with `customerName: "<script>alert(1)</script>"`
2. View the booking confirmation card and booking detail page
**Expected Results**: The literal string renders as text (escaped), no script executes; booking is created with the name stored as submitted
**Business Rule**: React's default escaping; no server-side HTML sanitization observed in `bookingService`/validators beyond length check
**Suggested Layer**: E2E

---

## Negative / Error

### TC-316: Requesting more seats than available (beyond zero) returns 400 with the real count
**Category**: Negative
**Priority**: P0
**Preconditions**: Event has personal `availableSeats = 3`
**Steps**:
1. Send `POST /api/bookings` with `quantity: 5`
**Expected Results**: HTTP 400; message "Only 3 seat(s) available, but 5 requested"; no booking created, no seats changed
**Business Rule**: `InsufficientSeatsError` in `bookingService.createBooking`
**Suggested Layer**: API

---

### TC-317: Sold-out event blocks booking in the UI
**Category**: Negative
**Priority**: P0
**Preconditions**: Event has `availableSeats = 0`
**Steps**:
1. Navigate to the sold-out event's detail page
**Expected Results**: "Available" meta shows "SOLD OUT" in red; Confirm button reads "Sold Out" and is disabled (`disabled={soldOut}`); form cannot be submitted
**Business Rule**: `soldOut = event.availableSeats === 0` in `BookingForm`
**Suggested Layer**: Component / E2E

---

### TC-318: Client-side validation blocks submission with empty required fields
**Category**: Negative
**Priority**: P1
**Preconditions**: User is on an event detail page
**Steps**:
1. Leave Full Name, Email, and Phone blank
2. Click "Confirm Booking"
**Expected Results**: Inline errors appear ("Name must be at least 2 chars", "Enter a valid email", "Enter a valid 10-digit phone"); no API request is sent (`validate()` runs before `createBooking`)
**Business Rule**: Frontend `validate()` in `BookingForm`
**Suggested Layer**: E2E / Component

---

### TC-319: Booking an event whose date has already passed is not blocked
**Category**: Negative
**Priority**: P2
**Preconditions**: An event exists (static or dynamic) with `eventDate` in the past
**Steps**:
1. Open the past-dated event's detail page
2. Book a ticket
**Expected Results**: Booking succeeds with no date-related error — neither `bookingValidator` nor `bookingService.createBooking` checks `eventDate` against "now" (only event *creation* validates a future date); flag this as a gap to confirm with the team, not necessarily a bug for a training sandbox
**Business Rule**: Absence of a past-event booking guard in `bookingService`/`bookingValidator`
**Suggested Layer**: API

---

## Edge Cases

### TC-412: Attempting one more ticket than available is blocked client-side
**Category**: Edge Case
**Priority**: P1
**Preconditions**: Event has `availableSeats = 5`
**Steps**:
1. Increment quantity to 5
2. Click "+" once more
**Expected Results**: Quantity stays at 5; "+" button is disabled (`disabled={form.quantity >= maxQty}`); no way to request 6 via the UI
**Business Rule**: `maxQty` cap in `BookingForm`
**Suggested Layer**: Component

---

### TC-413: Bypassing the UI cap via direct API call still gets rejected
**Category**: Edge Case
**Priority**: P1
**Preconditions**: Event has `availableSeats = 5`
**Steps**:
1. Send `POST /api/bookings` directly with `quantity: 6` (bypassing the UI's max-5 cap)
**Expected Results**: HTTP 400 `InsufficientSeatsError` — server-side seat check is independent of the UI cap
**Business Rule**: `bookingService.createBooking` seat check is authoritative
**Suggested Layer**: API

---

### TC-414: High-capacity event still caps UI quantity at 10, not `availableSeats`
**Category**: Edge Case
**Priority**: P2
**Preconditions**: Event has `availableSeats = 40000` (e.g., IPL Cricket Finals)
**Steps**:
1. Open the event detail page
2. Click "+" repeatedly
**Expected Results**: Quantity selector stops incrementing at 10 ("(max 10)"), not 40000 — the global per-booking ceiling of 10 always wins over the seat-based ceiling
**Business Rule**: `maxQty = Math.min(10, event.availableSeats)`; booking validator enforces `max: 10`
**Suggested Layer**: Component / API

---

### TC-415: Decrement button is disabled at quantity 1
**Category**: Edge Case
**Priority**: P2
**Preconditions**: User is on an event detail page, quantity defaults to 1
**Steps**:
1. Observe the "−" button at the default quantity
**Expected Results**: "−" button is disabled (`disabled={form.quantity <= 1}`); quantity cannot go below 1
**Business Rule**: Quantity lower bound in `BookingForm`
**Suggested Layer**: Component

---

### TC-416: Two near-simultaneous bookings for the last remaining seat — only one succeeds
**Category**: Edge Case
**Priority**: P1
**Preconditions**: Event has personal `availableSeats = 1` (dynamic event, same user issuing both requests to exercise `decrementSeats` on the same-event fallback path, or two different users on a static event)
**Steps**:
1. Fire two `POST /api/bookings` requests for `quantity: 1` back-to-back for the same event
**Expected Results**: Exactly one request succeeds (HTTP 2xx); the other fails with `InsufficientSeatsError` (HTTP 400); final `availableSeats` is 0, never negative
**Business Rule**: Seat-check race condition boundary in `bookingService.createBooking`
**Suggested Layer**: API

---

## UI State

### TC-514: Confirm button enters loading state while the booking request is in flight
**Category**: UI State
**Priority**: P1
**Preconditions**: User has filled a valid booking form; network is slow/throttled
**Steps**:
1. Click "Confirm Booking"
2. Observe the button immediately after click
**Expected Results**: Button shows its loading state (`loading={isPending}`) and is effectively non-interactive until the request resolves
**Business Rule**: `useCreateBooking` `isPending` wired to `Button`
**Suggested Layer**: Component / E2E

---

### TC-515: Confirmation card fully replaces the booking form on success
**Category**: UI State
**Priority**: P0
**Preconditions**: User submits a valid booking
**Steps**:
1. Submit the booking form
2. Observe the panel after success
**Expected Results**: The quantity selector and customer fields are no longer rendered; `BookingConfirmation` (ref, customer, tickets, total, navigation links) replaces them entirely
**Business Rule**: `confirmed` state gates `BookingForm` vs `BookingConfirmation`
**Suggested Layer**: Component / E2E

---

### TC-516: Booking error (e.g., insufficient seats) surfaces as a toast, form stays editable
**Category**: UI State
**Priority**: P1
**Preconditions**: Event seats changed to be fewer than the requested quantity between page load and submit (e.g., another tab books them first)
**Steps**:
1. Submit the booking form with a quantity no longer available
**Expected Results**: Error toast shows the server's message (e.g., "Only 0 seat(s) available, but 2 requested"); form remains visible and editable, no confirmation card shown
**Business Rule**: `onError` callback in `BookingForm.submit`
**Suggested Layer**: E2E

---

### TC-517: Available-seats badge color reflects urgency thresholds
**Category**: UI State
**Priority**: P2
**Preconditions**: Three events with `availableSeats` values: 0, 8, and 50
**Steps**:
1. Open each event's detail page
2. Observe the "Available" meta item color
**Expected Results**: 0 → red bold "SOLD OUT"; 8 (≤10) → amber "8 / totalSeats seats"; 50 (>10) → emerald "50 / totalSeats seats"
**Business Rule**: Conditional class logic in `MetaItem` for `availableSeats`
**Suggested Layer**: Component

---

### TC-518: Ticket count and price summary stay in sync while adjusting quantity
**Category**: UI State
**Priority**: P2
**Preconditions**: User is on an event detail page
**Steps**:
1. Click "+" and "−" several times in sequence
2. Observe `#ticket-count` and the price summary after each click
**Expected Results**: `#ticket-count` always matches `form.quantity`; price summary recalculates on every click with no stale value
**Business Rule**: Controlled state in `BookingForm`
**Suggested Layer**: Component

---
