import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`visit navigator has rounded outer corners in ${theme} theme`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/visit-planner');
    const previous = page.getByRole('button', { name: 'Previous week' });
    const trigger = page.getByRole('button', { name: 'Start date' });
    await expect(previous).toBeVisible();
    await expect(trigger).toBeVisible();
    expect(
      parseFloat(
        await previous.evaluate(
          (element) => getComputedStyle(element).borderTopLeftRadius,
        ),
      ),
    ).toBeGreaterThan(0);
    expect(
      parseFloat(
        await trigger.evaluate(
          (element) => getComputedStyle(element).borderTopRightRadius,
        ),
      ),
    ).toBeGreaterThan(0);
    expect(
      parseFloat(
        await trigger.evaluate(
          (element) => getComputedStyle(element).borderBottomRightRadius,
        ),
      ),
    ).toBeGreaterThan(0);
    await trigger.click();
    await expect(
      page.getByRole('dialog', { name: 'Choose start date' }),
    ).toBeVisible();
  });
}
