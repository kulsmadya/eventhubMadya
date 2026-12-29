import { test, expect } from '@playwright/test';

const BASE_URL      = 'https://eventhub.rahulshettyacademy.com';
const USER_EMAIL    = 'rahulshetty1@gmail.com';
const USER_PASSWORD = 'Magiclife1!';

// ── Helpers ────────────────────────────────────────────────────────────────────

async function login(page) {
  await page.goto(`${BASE_URL}/login`);
  await page.getByPlaceholder('you@email.com').fill(USER_EMAIL);
  await page.getByLabel('Password').fill(USER_PASSWORD);
  await page.locator('#login-btn').click();
  // Home page loads after login — "Browse Events →" link confirms successful auth
  await expect(page.getByRole('link', { name: /Browse Events/i }).first()).toBeVisible();
}

// ── Test Suite ─────────────────────────────────────────────────────────────────

test.describe('Book an Event — Golden Path', () => {

  // TC-010 + TC-011 + TC-014 ───────────────────────────────────────────────────
  test('TC-010: books an event end-to-end and the seat count updates immediately', async ({ page }) => {
    // -- Step 1: Login and go to the events list --
    await login(page);
    await page.goto(`${BASE_URL}/events`);

    // -- Step 2: Pick the first bookable (non-sold-out) event card --
    const firstCard = page.getByTestId('event-card').filter({
      has: page.getByTestId('book-now-btn'),
    }).first();
    await expect(firstCard).toBeVisible();
    const eventTitle = (await firstCard.locator('h3').textContent())?.trim() ?? '';
    console.log(`Booking event: "${eventTitle}"`);

    // -- Step 3: Click "Book Now" and land on the event detail page --
    await firstCard.getByTestId('book-now-btn').click();
    await expect(page).toHaveURL(/\/events\/\d+/);

    // -- Step 4: Capture the seat count before booking --
    const seatsMeta = page.getByText(/^\d+ \/ \d+ seats$/);
    await expect(seatsMeta).toBeVisible();
    const seatsBefore = Number((await seatsMeta.textContent())?.match(/^(\d+)/)?.[1]);
    expect(Number.isNaN(seatsBefore)).toBe(false);

    // -- Step 5: Leave quantity at 1 (default) and fill the customer form --
    await expect(page.locator('#ticket-count')).toHaveText('1');
    await page.getByLabel('Full Name').fill('Test User');
    await page.getByTestId('customer-email').fill('testuser@example.com');
    await page.getByPlaceholder('+91 98765 43210').fill('9876543210');

    // -- Step 6: Confirm the booking --
    await page.locator('.confirm-booking-btn').click();

    // -- Step 7: Assert the confirmation card renders with ref, customer, quantity, total --
    await expect(page.getByText('Booking Confirmed')).toBeVisible();

    const refEl = page.locator('.booking-ref');
    await expect(refEl).toBeVisible();
    const bookingRef = (await refEl.textContent())?.trim() ?? '';
    expect(bookingRef).toMatch(/^[A-Z0-9]-[A-Z0-9]{6}$/);
    console.log(`Booking confirmed. Ref: ${bookingRef}`);

    await expect(page.locator('span:text-is("Customer") + span')).toHaveText('Test User');
    await expect(page.locator('span:text-is("Tickets") + span')).toHaveText('1');
    await expect(page.locator('span:text-is("Total") + span')).toHaveText(/^\$[\d,]+$/);

    // -- Step 8: Assert navigation links on the confirmation card --
    await expect(page.getByRole('link', { name: 'View My Bookings' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Browse More Events' })).toBeVisible();

    // -- Step 9: Reload the event detail page and assert the seat count dropped by 1 --
    await page.reload();
    const seatsMetaAfter = page.getByText(/^\d+ \/ \d+ seats$/);
    await expect(seatsMetaAfter).toBeVisible();
    const seatsAfter = Number((await seatsMetaAfter.textContent())?.match(/^(\d+)/)?.[1]);
    expect(seatsAfter).toBe(seatsBefore - 1);
  });

});
