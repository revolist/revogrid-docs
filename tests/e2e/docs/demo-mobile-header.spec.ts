import { expect, test } from '@playwright/test';

for (const width of [390, 495, 1440]) {
  test(`Calendar demo header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/demo/calendar');
    const title = page.getByRole('heading', {
      name: 'Calendar Demo',
      exact: true,
    });
    const badge = page.locator('.demo-page-plan');
    await expect(badge).toHaveText('Advanced');
    const actions = page.locator('.demo-page-header-actions');
    const code = actions.getByRole('button', { name: 'Code', exact: true });
    const github = actions.getByRole('link', { name: 'GitHub', exact: true });
    const feedback = actions.getByRole('button', {
      name: 'Feedback',
      exact: true,
    });
    await expect(feedback).toBeVisible();
    if (width <= 700) {
      const boxes = await Promise.all(
        [code, github, feedback].map((el) => el.boundingBox()),
      );
      expect(
        Math.max(...boxes.map((b) => b!.y)) -
          Math.min(...boxes.map((b) => b!.y)),
      ).toBeLessThan(2);
      const titleBox = (await title.boundingBox())!;
      const badgeBox = (await badge.boundingBox())!;
      expect(badgeBox.y).toBeLessThan(titleBox.y + titleBox.height);
      expect(badgeBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
      const cta = (await actions
        .getByRole('link', { name: 'Use in your app', exact: true })
        .boundingBox())!;
      expect(Math.abs(cta.y - boxes[0]!.y)).toBeLessThan(2);
      expect(cta.x + cta.width).toBeLessThanOrEqual(width);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
}

test('Demo fills the mobile viewport without rounded outer surfaces', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/');
  const layout = page.locator('.demo-page-layout');
  const stage = page.locator('.demo-page-stage');
  await expect(stage).toBeVisible();
  const geometry = await layout.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return {
      left: rect.left,
      right: rect.right,
      padding: [
        style.paddingTop,
        style.paddingRight,
        style.paddingBottom,
        style.paddingLeft,
      ],
    };
  });
  expect(geometry.left).toBe(0);
  expect(geometry.right).toBe(390);
  expect(geometry.padding).toEqual(['0px', '0px', '0px', '0px']);
  await expect(stage).toHaveCSS('border-radius', '0px');
  const body = page.locator('.embedded-shell__body');
  const bodyBox = (await body.boundingBox())!;
  expect(bodyBox.x).toBe(0);
  expect(bodyBox.width).toBe(390);
  await expect(body).toHaveCSS('border-left-width', '0px');
  await expect(body).toHaveCSS('border-radius', '0px');
  await expect(page.locator('.embedded-shell')).toHaveCSS(
    'border-radius',
    '0px',
  );
  const actions = page.locator('.demo-page-header-actions');
  const codeBox = (await actions
    .getByRole('button', { name: 'Code' })
    .boundingBox())!;
  const tryBox = (await actions
    .getByRole('link', { name: 'Use in your app', exact: true })
    .boundingBox())!;
  expect(Math.abs(codeBox.y - tryBox.y)).toBeLessThan(2);
  expect(tryBox.x).toBeGreaterThan(codeBox.x);
  expect(tryBox.x + tryBox.width).toBeLessThanOrEqual(390);
  expect((await body.boundingBox())!.height).toBeGreaterThanOrEqual(844);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
