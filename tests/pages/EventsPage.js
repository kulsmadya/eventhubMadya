/** frontend/app/events/page.tsx + components/events/EventCard.jsx */
export class EventsPage {
  constructor(page) {
    this.page = page;
    this.eventCards = page.getByTestId('event-card');
  }

  async goto() {
    await this.page.goto('/events');
  }

  /** Cards that still have a visible "Book Now" button (i.e. not sold out). */
  bookableCards() {
    return this.eventCards.filter({ has: this.page.getByTestId('book-now-btn') });
  }

  cardByTitle(title) {
    return this.eventCards.filter({ hasText: title });
  }

  /**
   * Clicks "Book Now" on the first bookable card and returns its title.
   * Navigates to the event detail page (/events/:id).
   */
  async bookFirstAvailable() {
    const card = this.bookableCards().first();
    await card.waitFor({ state: 'visible' });
    const title = (await card.locator('h3').textContent())?.trim() ?? '';
    await card.getByTestId('book-now-btn').click();
    return title;
  }
}
