/** components/ui/ConfirmDialog.jsx — reusable across BookingCard and BookingDetailPage */
export class ConfirmDialogComponent {
  constructor(page) {
    this.page = page;
    this.yesBtn = page.locator('#confirm-dialog-yes');
  }

  textVisible(title) {
    return this.page.getByText(title);
  }

  async confirm() {
    await this.yesBtn.click();
  }
}
