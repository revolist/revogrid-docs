import { expect, test } from '@playwright/test';

for (const route of [
  '/gantt',
  '/kanban',
  '/jsscheduler',
  '/pivot/',
  '/charts/',
  '/excel-data-grid',
  '/',
]) {
  test(`shared FAQ expands and collapses answers on ${route}`, async ({
    page,
  }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const faq = page.locator('.rg-faq-section');
    const buttons = faq.getByRole('button');
    await expect(buttons.first()).toHaveAttribute('aria-expanded', 'true', {
      timeout: 30000,
    });
    const button = buttons.nth(1);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const answerId = await button.getAttribute('aria-controls');
    await expect(page.locator(`[id="${answerId}"]`)).toBeVisible();
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });
}
