import { expect, test } from '@playwright/test';

const menuSelector = '.VPLocalNav .menu';
const navigationSelector = '.demo-nav';

test('closed mobile navigation is not a keyboard destination and Escape returns focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/');
  const navigation = page.locator(navigationSelector);
  const menu = page.locator(menuSelector);
  await expect(menu).toHaveAttribute(
    'aria-controls',
    'demo-examples-navigation',
  );
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).toBeHidden();
  // Start at the document's real tab sequence, not a programmatically focused
  // sidebar control. Off-canvas links must never be reached while closed.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    expect(
      await navigation.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(false);
  }
  await menu.focus();
  await menu.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Demo examples' });
  const close = dialog.getByRole('button', { name: 'Close examples' });
  const search = dialog.getByRole('searchbox', { name: 'Find a demo' });
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(close).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  // Tab wraps at both ends of the drawer's actual visible controls.
  await page.keyboard.press('Shift+Tab');
  await expect(
    dialog.getByRole('link', { name: 'Performance Free', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await search.fill('showcases');
  await search.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await menu.press('Enter');
  await expect(close).toBeFocused();
  await close.press('Enter');
  await expect(menu).toBeFocused();
  await expect(navigation).toBeHidden();
});

test('showcase search stays in the owning product and exposes the current route', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/construction-operations');
  const navigation = page.getByRole('complementary', { name: 'Demo examples' });
  await expect(navigation.locator('a[aria-current="page"]')).toHaveAttribute(
    'href',
    '/demo/construction-operations',
  );
  await expect(
    navigation.getByRole('button', { name: 'Gantt', exact: true }),
  ).toHaveAttribute('aria-expanded', 'true');
  await navigation
    .getByRole('searchbox', { name: 'Find a demo' })
    .fill('showcases');
  for (const [group, path] of [
    ['data-grid', '/demo/financial-reporting'],
    ['pivot', '/demo/pivot-financial'],
    ['gantt', '/demo/construction-operations'],
    ['scheduler', '/demo/property-booking'],
  ]) {
    await expect(
      navigation.locator(`#demo-nav-group-${group} a[href="${path}"]`),
    ).toBeVisible();
  }
  await expect(
    navigation.locator('#demo-nav-group-gantt a[href="/demo/gantt"]'),
  ).toHaveCount(0);
  await navigation.locator('a[href="/demo/property-booking"]').click();
  await expect(page).toHaveURL(/\/demo\/property-booking$/);
  await expect(navigation.locator('a[aria-current="page"]')).toHaveAttribute(
    'href',
    '/demo/property-booking',
  );
});

test('mobile navigation to a different showcase and a desktop resize release the drawer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/');
  const menu = page.locator(menuSelector);
  const navigation = page.locator(navigationSelector);
  await menu.click();
  await navigation
    .getByRole('searchbox', { name: 'Find a demo' })
    .fill('Construction Operations');
  await navigation.locator('a[href="/demo/construction-operations"]').click();
  await expect(page).toHaveURL(/\/demo\/construction-operations$/);
  await expect(navigation).toBeHidden();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await menu.click();
  await expect(navigation).toHaveClass(/open/);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(navigation).not.toHaveClass(/open/);
  await expect(navigation).toBeVisible();
  await expect(navigation).not.toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await expect(navigation.locator('a[aria-current="page"]')).toHaveAttribute(
    'href',
    '/demo/construction-operations',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('modal navigation isolates the covered page and remains available through the tablet breakpoint', async ({
  page,
}) => {
  const menu = page.locator(menuSelector);
  const navigation = page.locator(navigationSelector);
  const background = page.locator('.VPNavBarTitle a').first();
  for (const width of [390, 960, 1099]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/demo/');
    await expect(menu).toBeVisible();
    await expect(navigation).toBeHidden();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    const dialog = page.getByRole('dialog', { name: 'Demo examples' });
    const close = dialog.getByRole('button', { name: 'Close examples' });
    await expect(close).toBeFocused();
    expect(
      await background.evaluate((element) => Boolean(element.closest('[inert]'))),
    ).toBe(true);
    // A real focus attempt must be rejected, not merely erased by a later Tab.
    await background.evaluate((element: HTMLElement) => element.focus());
    await expect(close).toBeFocused();
    await close.press('Escape');
    await expect(menu).toBeFocused();
    expect(
      await background.evaluate((element) => Boolean(element.closest('[inert]'))),
    ).toBe(false);
  }
  await menu.click();
  await page.setViewportSize({ width: 1100, height: 844 });
  await expect(navigation).toBeVisible();
  await expect(navigation).not.toHaveAttribute('aria-modal', 'true');
  await expect(menu).toBeHidden();
  expect(
    await background.evaluate((element) => Boolean(element.closest('[inert]'))),
  ).toBe(false);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});
