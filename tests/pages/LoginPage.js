import { expect } from '@playwright/test';

/** frontend/app/login/page.tsx */
export class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput    = page.getByPlaceholder('you@email.com');
    this.passwordInput = page.getByLabel('Password');
    this.loginBtn      = page.locator('#login-btn');
    this.browseEventsLink = page.getByRole('link', { name: /Browse Events/i }).first();
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginBtn.click();
    // Home page loads after login — "Browse Events →" link confirms successful auth
    await expect(this.browseEventsLink).toBeVisible();
  }
}
