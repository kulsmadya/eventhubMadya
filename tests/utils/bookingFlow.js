import { DEFAULT_CUSTOMER } from './testData.js';

/**
 * Cross-page workflow: books the first available (non-sold-out) event from
 * the events list and returns its booking reference + title.
 * Precondition: the page is already authenticated.
 */
export async function bookFirstAvailableEvent(eventsPage, eventDetailPage, customer = DEFAULT_CUSTOMER) {
  await eventsPage.goto();
  const eventTitle = await eventsPage.bookFirstAvailable();
  const bookingRef = await eventDetailPage.bookWithDefaults(customer);
  console.log(`Booking confirmed. Ref: ${bookingRef} (event: "${eventTitle}")`);
  return { bookingRef, eventTitle };
}
