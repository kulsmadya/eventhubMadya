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
  await expect(page.getByRole('link', { name: /Browse Events/i }).first()).toBeVisible();
}

/** Clears all bookings. Safe to call when already empty. */
async function clearBookings(page) {
  await page.goto(`${BASE_URL}/bookings`);
  const clearBtn = page.getByRole('button', { name: /clear all bookings/i });
  await expect(clearBtn).toBeVisible();
  if (await page.getByText('No bookings yet').isVisible()) return;

  page.once('dialog', (dialog) => dialog.accept());
  await clearBtn.click();
  await expect(page.getByText('No bookings yet')).toBeVisible();
}

/**
 * Books the first available event and returns its booking reference.
 * Precondition: user is logged in.
 */
async function bookEvent(page) {
  await page.goto(`${BASE_URL}/events`);
  const firstCard = page.getByTestId('event-card').filter({
    has: page.getByTestId('book-now-btn'),
  }).first();
  await expect(firstCard).toBeVisible();
  await firstCard.getByTestId('book-now-btn').click();
  await expect(page).toHaveURL(/\/events\/\d+/);

  await page.getByLabel('Full Name').fill('Test User');
  await page.getByTestId('customer-email').fill('testuser@example.com');
  await page.getByPlaceholder('+91 98765 43210').fill('9876543210');
  await page.getByRole('button', { name: 'Confirm Booking' }).click();

  const refEl = page.locator('.booking-ref').first();
  await expect(refEl).toBeVisible();
  const bookingRef = ((await refEl.textContent()) ?? '').trim();
  console.log(`Booking confirmed. Ref: ${bookingRef}`);
  return bookingRef;
}

// ── Tests ──────────────────────────────────────────────────────────────────────

test.describe('Booking Management — Cancel from list', () => {

  // TC-008 ───────────────────────────────────────────────────────────────────
  test('TC-008: cancels one booking from the list card, other booking remains, user stays on /bookings', async ({ page }) => {
    // -- Step 1: Login and start from a clean state --
    await login(page);
    await clearBookings(page);

    // -- Step 2: Create two bookings --
    const refToCancel = await bookEvent(page);
    const refToKeep   = await bookEvent(page);
    expect(refToCancel).not.toBe(refToKeep);

    // -- Step 3: Open the bookings list and confirm both are shown --
    await page.goto(`${BASE_URL}/bookings`);
    const cardToCancel = page.getByTestId('booking-card').filter({ hasText: refToCancel });
    const cardToKeep   = page.getByTestId('booking-card').filter({ hasText: refToKeep });
    await expect(cardToCancel).toHaveCount(1);
    await expect(cardToKeep).toHaveCount(1);

    // -- Step 4: Click Cancel on the target card and see the confirm dialog --
    await cardToCancel.getByTestId('cancel-booking-btn').click();
    await expect(page.getByText('Cancel this booking?')).toBeVisible();
    await expect(page.getByText(`This will cancel ${refToCancel}`)).toBeVisible();

    // -- Step 5: Confirm --
    await page.getByTestId('confirm-dialog-yes').click();

    // -- Step 6: Toast shown, user stays on /bookings, only the target card is gone --
    await expect(page.getByText('Booking cancelled successfully')).toBeVisible();
    await expect(page).toHaveURL(`${BASE_URL}/bookings`);
    await expect(cardToCancel).toHaveCount(0);
    await expect(cardToKeep).toHaveCount(1);
    await expect(page.getByText('No bookings yet')).not.toBeVisible();
  });

});
