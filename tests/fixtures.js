import { test as base, expect } from '@playwright/test';
import { LoginPage }         from './pages/LoginPage.js';
import { EventsPage }        from './pages/EventsPage.js';
import { EventDetailPage }   from './pages/EventDetailPage.js';
import { BookingsPage }      from './pages/BookingsPage.js';
import { BookingDetailPage } from './pages/BookingDetailPage.js';
import { USER_EMAIL, USER_PASSWORD, DEFAULT_CUSTOMER } from './utils/testData.js';

/**
 * Custom fixtures that wire up the Page Object Model and common preconditions
 * (login, clean booking state) so individual specs stay focused on behavior.
 * See playwright-best-practices skill §5 (POM Rules).
 */
export const test = base.extend({
  loginPage:         async ({ page }, use) => { await use(new LoginPage(page)); },
  eventsPage:        async ({ page }, use) => { await use(new EventsPage(page)); },
  eventDetailPage:   async ({ page }, use) => { await use(new EventDetailPage(page)); },
  bookingsPage:      async ({ page }, use) => { await use(new BookingsPage(page)); },
  bookingDetailPage: async ({ page }, use) => { await use(new BookingDetailPage(page)); },

  /** A `page` that is already logged in as the shared test account. */
  authenticatedPage: async ({ page, loginPage }, use) => {
    await loginPage.goto();
    await loginPage.login(USER_EMAIL, USER_PASSWORD);
    await use(page);
  },

  /**
   * An authenticated page with zero bookings — the common precondition for
   * tests that create their own booking(s) and assert on a clean list.
   */
  cleanBookingsPage: async ({ authenticatedPage, bookingsPage }, use) => {
    await bookingsPage.goto();
    await bookingsPage.clearAll();
    await use(authenticatedPage);
  },
});

export { expect, USER_EMAIL, USER_PASSWORD, DEFAULT_CUSTOMER };
