import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`project budget edit dialog follows ${theme} appearance`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/project-budget');
    await page
      .getByRole('button', { name: 'Open Main studio construction' })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('tab', { name: 'Activity' }).click();
    await dialog.getByRole('button', { name: 'Edit Line' }).click();
    const subtitle = dialog.locator('.budget-edit__subtitle');
    const stepper = dialog.locator('.budget-edit__stepper').first();
    const calendar = dialog.getByRole('button', { name: 'Choose Ends' });
    const total = dialog.locator('.budget-edit__total strong');
    const endInput = dialog.locator(
      'rv-calendar-field input[aria-label="Ends"]',
    );
    await expect(endInput).toBeEnabled();
    await endInput.focus();
    const outline = await endInput.evaluate(
      (element) => getComputedStyle(element).outlineColor,
    );
    expect(outline).not.toBe('rgb(115, 115, 115)');
    const brightness = (value: string) =>
      value
        .match(/\d+/g)!
        .slice(0, 3)
        .map(Number)
        .reduce((a, b) => a + b, 0) / 3;
    const colors = await Promise.all([
      subtitle.evaluate(
        (element) => getComputedStyle(element).borderBottomColor,
      ),
      stepper.evaluate((element) => getComputedStyle(element).borderColor),
      calendar.evaluate((element) => getComputedStyle(element).backgroundColor),
      total.evaluate((element) => getComputedStyle(element).color),
    ]);
    if (theme === 'dark') {
      for (const color of colors.slice(0, 3))
        expect(brightness(color)).toBeLessThan(120);
      expect(brightness(colors[3])).toBeGreaterThan(160);
    } else {
      expect(brightness(colors[0])).toBeGreaterThan(180);
      expect(brightness(colors[1])).toBeGreaterThan(180);
      expect(brightness(colors[2])).toBeGreaterThan(180);
      expect(brightness(colors[3])).toBeLessThan(120);
    }
    const hours = dialog.getByRole('spinbutton', {
      name: 'Hours',
      exact: true,
    });
    const oldValue = Number(await hours.inputValue());
    await dialog.getByRole('button', { name: 'Increase Hours' }).click();
    await expect(hours).toHaveValue(String(oldValue + 1));
    await calendar.click();
    const picker = page.getByRole('dialog', { name: 'Choose Ends' });
    await expect(picker).toBeVisible();
    const popupBackground = await picker.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    if (theme === 'dark') expect(brightness(popupBackground)).toBeLessThan(120);
    else expect(brightness(popupBackground)).toBeGreaterThan(180);
    await expect(
      picker.locator('.revo-calendar__day:not([disabled])').first(),
    ).toBeVisible();
  });
}
