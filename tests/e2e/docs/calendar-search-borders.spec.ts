import { expect, test } from '@playwright/test';

test('calendar search uses a single focus treatment', async ({ page }) => {
  await page.goto('/demo/calendar');
  const search = page.getByRole('searchbox', { name: 'Filter events' });
  await expect(search).toBeVisible();
  await search.focus();
  const styles = await search.evaluate((el) => {
    const s = getComputedStyle(el);
    const p = getComputedStyle(el.parentElement!);
    return {
      html: el.outerHTML,
      border: s.border,
      outline: s.outline,
      shadow: s.boxShadow,
      parentBorder: p.border,
      parentShadow: p.boxShadow,
    };
  });
  expect(styles.shadow).toBe('none');
  expect(styles.border).not.toContain('rgba(0, 0, 0, 0)');
});
