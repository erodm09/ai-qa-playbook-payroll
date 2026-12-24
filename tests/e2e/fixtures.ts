import { test as base } from '@playwright/test';
import { PayrollPage } from './pages/payroll-page.ts';

export const test = base.extend<{ payroll: PayrollPage }>({
  payroll: async ({ page }, use) => {
    const payroll = new PayrollPage(page);
    await payroll.open();
    await use(payroll);
  },
});

export { expect } from '@playwright/test';
