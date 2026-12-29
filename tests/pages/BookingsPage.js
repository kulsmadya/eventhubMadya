import { expect } from '@playwright/test';
import { ConfirmDialogComponent } from './components/ConfirmDialog.js';

/** frontend/app/bookings/page.tsx + components/bookings/BookingCard.jsx */
export class BookingsPage {
  constructor(page) {
    this.page = page;
    this.confirmDialog = new ConfirmDialogComponent(page);

    this.bookingCards   = page.getByTestId('booking-card');
    this.clearAllBtn    = page.getByRole('button', { name: /clear all bookings/i });
    this.emptyStateText = page.getByText('No bookings yet');
    this.browseEventsLink = page.getByRole('main').getByRole('link', { name: 'Browse Events' });
  }

  async goto() {
    await this.page.goto('/bookings');
  }

  cardByRef(bookingRef) {
    return this.bookingCards.filter({ hasText: bookingRef });
  }

  /** Clears all bookings via the confirm() browser dialog. Safe to call when already empty. */
  async clearAll() {
    await expect(this.clearAllBtn).toBeVisible();
    if (await this.emptyStateText.isVisible()) return;

    this.page.once('dialog', (dialog) => dialog.accept());
    await this.clearAllBtn.click();
    await expect(this.emptyStateText).toBeVisible();
  }

  /** Opens the detail page for a given booking's card. */
  async viewDetails(bookingRef) {
    await this.cardByRef(bookingRef).getByRole('link', { name: 'View Details' }).click();
  }

  /** Clicks the Cancel button on a specific list card (not the detail page). Leaves the confirm dialog open. */
  async cancelFromCard(bookingRef) {
    await this.cardByRef(bookingRef).getByTestId('cancel-booking-btn').click();
  }
}
