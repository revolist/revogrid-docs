import { expect, test } from '@playwright/test';

test('long grouped filter scrolls in both directions inside the panel', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto('/demo/ads-analytics');
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Campaign filters' });
  const add = panel.getByRole('button', { name: 'Add condition' }).first();
  for (let i = 0; i < 12; i++) await add.click();
  const scroll = panel;
  await expect
    .poll(() => scroll.evaluate((el) => el.scrollHeight - el.clientHeight))
    .toBeGreaterThan(50);
  await scroll.evaluate((el) => {
    el.scrollTop = 0;
  });
  const box = (await scroll.boundingBox())!;
  await page.mouse.move(
    box.x + box.width / 2,
    box.y + Math.min(box.height / 2, 250),
  );
  await page.mouse.wheel(0, 400);
  await expect
    .poll(() => scroll.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  const down = await scroll.evaluate((el) => el.scrollTop);
  await page.mouse.wheel(0, -200);
  await expect
    .poll(() => scroll.evaluate((el) => el.scrollTop))
    .toBeLessThan(down);
});
