import { expect, test } from '@playwright/test';

test('pricing shows how much developer time covers each license', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });

  const calculator = page.getByRole('region', {
    name: 'When does RevoGrid pay for itself?',
  });
  const slider = calculator.getByRole('slider', {
    name: 'Developer hourly cost',
  });
  const results = calculator.getByRole('definition');

  await expect(slider).toHaveValue('25');
  await expect(results).toHaveText(['8 hours/year', '20 hours/year']);

  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '$30 per hour');
  await expect(results).toHaveText(['6.6 hours/year', '16.6 hours/year']);

  await slider.press('End');
  await expect(slider).toHaveValue('150');
  await expect(results).toHaveText(['1.3 hours/year', '3.3 hours/year']);
});

test('mobile dark pricing uses the active promotion in its calculation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.clock.setFixedTime(new Date('2026-08-01T12:00:00Z'));
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });

  const calculator = page.getByRole('region', {
    name: 'When does RevoGrid pay for itself?',
  });
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(calculator.getByRole('term')).toHaveText(
    ['Pro Lite $149/year', 'Pro Advanced $375/year'],
    { useInnerText: true },
  );
  await expect(calculator.getByRole('definition')).toHaveText([
    '6 hours/year',
    '15 hours/year',
  ]);

  await calculator.scrollIntoViewIfNeeded();
  await expect(calculator).toBeInViewport({ ratio: 1 });
});
