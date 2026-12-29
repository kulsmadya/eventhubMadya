import { expect } from '@playwright/test';

/** frontend/app/events/[id]/page.tsx — BookingForm + BookingConfirmation */
export class EventDetailPage {
  constructor(page) {
    this.page = page;

    // Event meta
    this.seatsMeta = page.getByText(/^\d+ \/ \d+ seats$/);

    // Booking form
    this.ticketCount     = page.locator('#ticket-count');
    this.incrementBtn    = page.getByRole('button', { name: '+' });
    this.decrementBtn    = page.getByRole('button', { name: '−' });
    this.fullNameInput   = page.getByLabel('Full Name');
    this.emailInput      = page.getByTestId('customer-email');
    this.phoneInput      = page.getByPlaceholder('+91 98765 43210');
    this.confirmBookingBtn = page.locator('#confirm-booking');

    // Confirmation card
    this.confirmedHeading = page.getByText('Booking Confirmed');
    this.bookingRef       = page.locator('.booking-ref');
    this.viewMyBookingsLink   = page.getByRole('link', { name: 'View My Bookings' });
    this.browseMoreEventsLink = page.getByRole('link', { name: 'Browse More Events' });

    // NOTE: data-testid attributes exist in frontend source
    // (BookingConfirmation's Row component → booking-customer/booking-tickets/booking-total)
    // but this suite runs against the hosted deployment, which may lag source by a release.
    // Scope by row container instead of a brittle sibling-CSS chain until that's confirmed live.
    this._rowValue = (label) =>
      page.locator('div.flex.items-center.justify-between').filter({ hasText: label }).locator('span').last();
  }

  async waitForLoaded() {
    await expect(this.page).toHaveURL(/\/events\/\d+/);
  }

  /** Returns the current "available / total" seat count as a number. */
  async getAvailableSeats() {
    await expect(this.seatsMeta).toBeVisible();
    const text = (await this.seatsMeta.textContent()) ?? '';
    return Number(text.match(/^(\d+)/)?.[1]);
  }

  async fillCustomerForm({ name, email, phone }) {
    await this.fullNameInput.fill(name);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
  }

  async confirmBooking() {
    await this.confirmBookingBtn.click();
    await expect(this.confirmedHeading).toBeVisible();
  }

  /** Reads the generated booking reference off the confirmation card. */
  async getBookingRef() {
    await expect(this.bookingRef.first()).toBeVisible();
    return ((await this.bookingRef.first().textContent()) ?? '').trim();
  }

  confirmationField(label) {
    return this._rowValue(label);
  }

  /**
   * End-to-end convenience: fills the default customer form and confirms the
   * booking at quantity 1. Precondition: already on an event detail page.
   */
  async bookWithDefaults(customer) {
    await this.waitForLoaded();
    await this.fillCustomerForm(customer);
    await this.confirmBooking();
    return this.getBookingRef();
  }
}
