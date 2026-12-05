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

test('visit navigator keeps connected buttons when Today is disabled or enabled', async ({
  page,
}) => {
  await page.goto('/demo/visit-planner');
  const previous = page.getByRole('button', { name: 'Previous week' });
  const today = page.getByRole('button', { name: 'Today', exact: true });
  const next = page.getByRole('button', { name: 'Next week' });
  await expect(today).toBeDisabled();
  for (const button of [previous, today, next]) {
    await expect(button).toBeVisible();
  }
  const checkGeometry = async () => {
    const buttons = await Promise.all(
      [previous, today, next].map((button) =>
        button.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return {
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
            radius: style.borderRadius,
          };
        }),
      ),
    );
    expect(buttons[1].radius).toBe('0px');
    expect(Math.abs(buttons[0].top - buttons[1].top)).toBeLessThan(1);
    expect(Math.abs(buttons[1].top - buttons[2].top)).toBeLessThan(1);
    expect(Math.abs(buttons[0].right - buttons[1].left)).toBeLessThanOrEqual(1);
    expect(Math.abs(buttons[1].right - buttons[2].left)).toBeLessThanOrEqual(1);
  };
  await checkGeometry();
  await next.click();
  await expect(today).toBeEnabled();
  await checkGeometry();
  await today.click();
  await expect(today).toBeDisabled();
});
