import { expect } from '@playwright/test';
import { ConfirmDialogComponent } from './components/ConfirmDialog.js';

/** frontend/app/bookings/[id]/page.tsx */
export class BookingDetailPage {
  constructor(page) {
    this.page = page;
    this.confirmDialog = new ConfirmDialogComponent(page);

    this.breadcrumbRef = page.locator('span.font-mono.font-bold').first();
    this.eventDetailsHeading    = page.getByText('Event Details');
    this.customerDetailsHeading = page.getByText('Customer Details');
    this.paymentSummaryHeading  = page.getByText('Payment Summary');
    this.totalPaidLabel         = page.getByText('Total Paid');
    this.checkRefundBtn         = page.locator('#check-refund-btn');

    this.cancelBookingBtn = page.getByRole('button', { name: 'Cancel Booking' });
  }

  async waitForLoaded() {
    await expect(this.page).toHaveURL(/\/bookings\/\d+/);
  }

  /** Opens the cancel confirmation dialog and accepts it. */
  async cancelBooking() {
    await this.cancelBookingBtn.click();
    await expect(this.confirmDialog.textVisible('Cancel this booking?')).toBeVisible();
    await expect(this.confirmDialog.yesBtn).toBeVisible();
    await this.confirmDialog.confirm();
  }
}
