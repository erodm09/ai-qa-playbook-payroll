import type { Locator, Page } from '@playwright/test';

export class PayrollPage {
  readonly heading: Locator;
  readonly employeeLinks: Locator;
  readonly payslip: Locator;
  readonly alert: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Fictional Payroll' });
    this.employeeLinks = page.getByRole('navigation', { name: 'Employees' }).getByRole('link');
    this.payslip = page.getByRole('region', { name: 'Payslip' });
    this.alert = page.getByRole('alert');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async selectEmployee(name: string): Promise<void> {
    await this.employeeLinks.filter({ hasText: name }).click();
  }

  async showMonth(month: string): Promise<void> {
    await this.page.getByLabel('Pay period').fill(month);
    await this.page.getByRole('button', { name: 'Show' }).click();
  }

  /** The amount cell on the payslip line with this label. */
  amount(label: string): Locator {
    return this.payslip.getByRole('row').filter({ hasText: label }).getByRole('cell');
  }
}
