import { expect, test } from '@playwright/test';

test('Excel feature cards and illustrations follow the site theme', async ({
  page,
}) => {
  await page.goto('/excel-data-grid', { waitUntil: 'domcontentloaded' });
  const section = page.locator('#excel-features');
  const card = section.locator('article').first();
  const illustration = card.locator(':scope > div').first();
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect(section).toHaveCSS('background-color', 'rgb(10, 12, 11)');
  await expect(card).toHaveCSS('background-color', 'rgb(21, 25, 24)');
  await expect(illustration).toHaveCSS('background-color', 'rgb(17, 21, 20)');
  await expect(section.locator('h2')).toHaveCSS('color', 'rgb(237, 239, 238)');
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await expect(section).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
