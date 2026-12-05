import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`project budget profile uses readable ${theme} surfaces`, async ({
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
    const brightness = (value: string) => {
      const values = value
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
      return (
        (values.reduce((a, b) => a + b, 0) / 3) *
        (value.startsWith('color(') ? 255 : 1)
      );
    };
    const color = (
      selector: string,
      property:
        | 'backgroundColor'
        | 'color'
        | 'borderColor'
        | 'borderBottomColor',
    ) =>
      dialog
        .locator(selector)
        .first()
        .evaluate((element, key) => getComputedStyle(element)[key], property);
    const badge = dialog.locator('.budget-profile__spend-value span').first();
    const peer = dialog.locator('.budget-profile__peer').first();
    await expect(peer).toBeVisible();
    if (theme === 'dark') {
      expect(
        brightness(
          await color('.budget-profile__heading', 'borderBottomColor'),
        ),
      ).toBeLessThan(120);
      expect(
        brightness(await color('.budget-profile__spend', 'borderColor')),
      ).toBeLessThan(120);
      expect(
        brightness(await color('.budget-profile__status', 'backgroundColor')),
      ).toBeLessThan(120);
      expect(
        brightness(
          await badge.evaluate(
            (element) => getComputedStyle(element).backgroundColor,
          ),
        ),
      ).toBeLessThan(120);
      expect(
        brightness(
          await badge.evaluate((element) => getComputedStyle(element).color),
        ),
      ).toBeGreaterThan(140);
      expect(
        brightness(
          await peer.evaluate(
            (element) => getComputedStyle(element).backgroundColor,
          ),
        ),
      ).toBeLessThan(120);
      expect(
        brightness(
          await peer.evaluate((element) => getComputedStyle(element).color),
        ),
      ).toBeGreaterThan(140);
    } else {
      expect(
        brightness(await color('.budget-profile__spend', 'borderColor')),
      ).toBeGreaterThan(180);
    }
    await dialog.getByRole('tab', { name: 'Decision' }).click();
    await expect(dialog.locator('.budget-profile__decision')).toBeVisible();
    await dialog.getByRole('button', { name: 'Adjust', exact: true }).click();
    if (theme === 'dark') {
      expect(
        brightness(await color('.budget-decision-stepper', 'backgroundColor')),
      ).toBeLessThan(120);
      expect(
        brightness(await color('.budget-decision-stepper', 'borderColor')),
      ).toBeLessThan(120);
    }
    await dialog.getByRole('tab', { name: 'Activity' }).click();
    await expect(
      dialog.locator('.budget-profile__activity-summary'),
    ).toBeVisible();
    if (theme === 'dark') {
      expect(
        brightness(
          await color('.budget-profile__activity-summary', 'borderColor'),
        ),
      ).toBeLessThan(120);
    }
  });
}
