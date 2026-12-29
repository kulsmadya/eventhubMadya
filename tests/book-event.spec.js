import { test, expect, DEFAULT_CUSTOMER } from './fixtures.js';

test.describe('Book an Event — Golden Path', () => {

  // TC-010 + TC-011 + TC-014 ───────────────────────────────────────────────────
  test('TC-010: books an event end-to-end and the seat count updates immediately', async ({
    authenticatedPage: page, eventsPage, eventDetailPage,
  }) => {
    // -- Step 1: Go to the events list --
    await eventsPage.goto();

    // -- Step 2: Pick the first bookable (non-sold-out) event card --
    const eventTitle = await eventsPage.bookFirstAvailable();
    console.log(`Booking event: "${eventTitle}"`);
    await eventDetailPage.waitForLoaded();

    // -- Step 3: Capture the seat count before booking --
    const seatsBefore = await eventDetailPage.getAvailableSeats();
    expect(seatsBefore).not.toBeNaN();
    expect(seatsBefore).toBeGreaterThan(1); // avoid hitting the SOLD OUT / 0-seats edge case below

    // -- Step 4: Leave quantity at 1 (default), fill the customer form, confirm --
    await expect(eventDetailPage.ticketCount).toHaveText('1');
    await eventDetailPage.fillCustomerForm(DEFAULT_CUSTOMER);
    await eventDetailPage.confirmBooking();

    // -- Step 5: Assert the confirmation card renders with ref, customer, quantity, total --
    const bookingRef = await eventDetailPage.getBookingRef();
    expect(bookingRef).toMatch(/^[A-Z0-9]-[A-Z0-9]{6}$/);
    console.log(`Booking confirmed. Ref: ${bookingRef}`);

    await expect(eventDetailPage.confirmationField('Customer')).toHaveText(DEFAULT_CUSTOMER.name);
    await expect(eventDetailPage.confirmationField('Tickets')).toHaveText('1');
    await expect(eventDetailPage.confirmationField('Total')).toHaveText(/^\$[\d,]+$/);

    // -- Step 6: Assert navigation links on the confirmation card --
    await expect(eventDetailPage.viewMyBookingsLink).toBeVisible();
    await expect(eventDetailPage.browseMoreEventsLink).toBeVisible();

    // -- Step 7: Reload the event detail page and assert the seat count dropped by 1 --
    await page.reload();
    const seatsAfter = await eventDetailPage.getAvailableSeats();
    expect(seatsAfter).toBe(seatsBefore - 1);
    //ok done
  });

});
