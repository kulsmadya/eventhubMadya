import { test, expect } from './fixtures.js';
import { bookFirstAvailableEvent } from './utils/bookingFlow.js';

test.describe('Booking Management — Cancel from list', () => {

  // TC-008 ───────────────────────────────────────────────────────────────────
  test('TC-008: cancels one booking from the list card, other booking remains, user stays on /bookings', async ({
    cleanBookingsPage: page, eventsPage, eventDetailPage, bookingsPage,
  }) => {
    // -- Step 1: Create two bookings --
    const { bookingRef: refToCancel } = await bookFirstAvailableEvent(eventsPage, eventDetailPage);
    const { bookingRef: refToKeep }   = await bookFirstAvailableEvent(eventsPage, eventDetailPage);
    expect(refToCancel).not.toBe(refToKeep);

    // -- Step 2: Open the bookings list and confirm both are shown --
    await bookingsPage.goto();
    const cardToCancel = bookingsPage.cardByRef(refToCancel);
    const cardToKeep   = bookingsPage.cardByRef(refToKeep);
    await expect(cardToCancel).toHaveCount(1);
    await expect(cardToKeep).toHaveCount(1);

    // -- Step 3: Click Cancel on the target card and see the confirm dialog --
    await bookingsPage.cancelFromCard(refToCancel);
    await expect(bookingsPage.confirmDialog.textVisible('Cancel this booking?')).toBeVisible();
    await expect(bookingsPage.confirmDialog.textVisible(`This will cancel ${refToCancel}`)).toBeVisible();

    // -- Step 4: Confirm --
    await bookingsPage.confirmDialog.confirm();

    // -- Step 5: Toast shown, user stays on /bookings, only the target card is gone --
    await expect(page.getByText('Booking cancelled successfully')).toBeVisible();
    await expect(page).toHaveURL(/\/bookings$/);
    await expect(cardToCancel).toHaveCount(0);
    await expect(cardToKeep).toHaveCount(1);
    await expect(bookingsPage.emptyStateText).not.toBeVisible();
  });

});
