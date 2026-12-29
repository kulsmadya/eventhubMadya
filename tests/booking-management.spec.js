import { test, expect, DEFAULT_CUSTOMER } from './fixtures.js';
import { bookFirstAvailableEvent } from './utils/bookingFlow.js';

test.describe('Booking Management — Critical Happy Paths', () => {

  // TC-001 ───────────────────────────────────────────────────────────────────
  test('TC-001: displays booking card on bookings list page', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage,
  }) => {
    // -- Step 1: Create one booking (fixture already logged in + cleared) --
    const { bookingRef, eventTitle } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Navigate to /bookings --
    await bookingsPage.goto();

    // -- Step 3: Assert booking card appears with correct data --
    const card = bookingsPage.cardByRef(bookingRef);
    await expect(card).toBeVisible();
    await expect(card).toContainText(eventTitle);
    await expect(card).toContainText('confirmed');
    await expect(card).toContainText(bookingRef);
  });

  // TC-002 ───────────────────────────────────────────────────────────────────
  test('TC-002: shows all sections on booking detail page', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage, bookingDetailPage,
  }) => {
    // -- Step 1: Create one booking --
    const { bookingRef, eventTitle } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Navigate to /bookings and click View Details --
    await bookingsPage.goto();
    await bookingsPage.viewDetails(bookingRef);
    await bookingDetailPage.waitForLoaded();

    // -- Step 3: Verify breadcrumb shows booking ref --
    await expect(bookingDetailPage.breadcrumbRef).toContainText(bookingRef);

    // -- Step 4: Verify event details section --
    await expect(bookingDetailPage.eventDetailsHeading).toBeVisible();
    await expect(page.getByText(eventTitle).first()).toBeVisible();

    // -- Step 5: Verify customer details section --
    await expect(bookingDetailPage.customerDetailsHeading).toBeVisible();
    await expect(page.getByText(DEFAULT_CUSTOMER.name)).toBeVisible();

    // -- Step 6: Verify payment summary section --
    await expect(bookingDetailPage.paymentSummaryHeading).toBeVisible();
    await expect(bookingDetailPage.totalPaidLabel).toBeVisible();

    // -- Step 7: Verify refund eligibility check button is present --
    await expect(bookingDetailPage.checkRefundBtn).toBeVisible();
  });

  // TC-006 ───────────────────────────────────────────────────────────────────
  test('TC-006: navigates to bookings list after booking via View My Bookings link', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage,
  }) => {
    // -- Step 1: Book the first available event --
    const { bookingRef } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Click "View My Bookings" link on confirmation card --
    await eventDetailPage.viewMyBookingsLink.click();
    await expect(page).toHaveURL(/\/bookings$/);

    // -- Step 3: Assert the new booking appears in the list --
    await expect(bookingsPage.cardByRef(bookingRef)).toBeVisible();
  });

  // TC-102 ───────────────────────────────────────────────────────────────────
  test('TC-102: booking reference starts with first letter of event title (uppercase)', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage,
  }) => {
    // -- Step 1: Book first available event and capture title --
    const { bookingRef, eventTitle } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Assert ref starts with the event title's first char --
    const expectedPrefix = eventTitle[0].toUpperCase();
    expect(bookingRef).toMatch(new RegExp(`^${expectedPrefix}-[A-Z0-9]{6}$`));
    console.log(`Ref "${bookingRef}" correctly starts with "${expectedPrefix}-" (event: "${eventTitle}")`);
  });

  // TC-003 + TC-506 ──────────────────────────────────────────────────────────
  test('TC-003: cancels booking from detail page — shows toast and redirects', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage, bookingDetailPage,
  }) => {
    // -- Step 1: Create one booking --
    const { bookingRef } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Navigate to booking detail via View Details --
    await bookingsPage.goto();
    await bookingsPage.viewDetails(bookingRef);
    await bookingDetailPage.waitForLoaded();

    // -- Step 3-5: Cancel and confirm via the dialog --
    await bookingDetailPage.cancelBooking();

    // -- Step 6: Assert redirect to /bookings and success toast --
    await expect(page).toHaveURL(/\/bookings$/);
    await expect(page.getByText('Booking cancelled successfully')).toBeVisible();

    // -- Step 7: Assert booking is no longer in the list --
    await expect(bookingsPage.emptyStateText).toBeVisible();
  });

  // TC-004 ───────────────────────────────────────────────────────────────────
  test('TC-004: clears all bookings and shows empty state', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage,
  }) => {
    // -- Step 1: Create one booking --
    await bookFirstAvailableEvent(eventsPage, eventDetailPage);

    // -- Step 2: Navigate to /bookings and verify booking exists --
    await bookingsPage.goto();
    await expect(bookingsPage.bookingCards.first()).toBeVisible();

    // -- Step 3-4: Clear all bookings and assert empty state --
    await bookingsPage.clearAll();
    await expect(bookingsPage.browseEventsLink).toBeVisible();
  });

});
