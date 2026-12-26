import { expect, test } from '@playwright/test';

test('the public trial page copies package-aware setup commands without a form', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/trial?product=gantt');

  await expect(
    page.getByRole('heading', { name: 'Install Gantt Trial' }),
  ).toBeVisible();
  await expect(page.getByText('No login or token is needed.')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'How can we help?' }),
  ).toBeVisible();
  const contact = page.getByRole('button', { name: 'Contact Us', exact: true });
  await expect(contact).toHaveAttribute('type', 'submit');
  await expect(contact).toHaveClass(/VPButton/);
  await expect(contact.locator('svg')).toHaveCount(0);

  const packages = page.getByRole('group', { name: 'Gantt Trial packages' });
  const packageCopy = packages.getByRole('button', { name: 'Copy' });
  await packageCopy.focus();
  await expect(packageCopy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain('npm install @revolist/gantt-trial');
  await expect(packages.getByRole('status')).toHaveText('Copied');
  await expect(packageCopy).toHaveClass(/rv-btn/);
  await packageCopy.click();
  await expect(packages.getByRole('status')).toHaveText('Copied');

  const registry = page.getByRole('group', { name: 'Registry setup command' });
  await registry.getByRole('button', { name: 'Copy' }).click();
  await expect(registry.getByRole('status')).toHaveText('Copied');
  await expect(packages.getByRole('status')).toBeEmpty();
});

test('the trial setup stays usable on a narrow viewport when clipboard access is unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/trial');

  const quickStart = page.getByRole('complementary', {
    name: 'Install RevoGrid Pro Trial',
  });
  await expect(quickStart).toBeVisible();
  expect((await quickStart.boundingBox())!.width).toBeLessThanOrEqual(390);

  const registry = quickStart.getByRole('group', {
    name: 'Registry setup command',
  });
  await registry.getByRole('button', { name: 'Copy' }).click();
  await expect(registry.getByRole('alert')).toHaveText(
    'Copy is unavailable in this browser. Select the command and copy it manually.',
  );
  await expect(registry.getByRole('status')).toBeEmpty();
});

for (const width of [1440, 390]) {
  test(`the starter and Vite examples can be opened and copied at ${width}px`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/trial');

    const examples = [
      ['Run the starter locally', 'Terminal', 'corepack pnpm dev'],
      [
        'Run a Tree example in Vite',
        'main.js',
        'grid.plugins = [TreeDataPlugin]',
      ],
    ] as const;
    for (const [title, label, expectedCode] of examples) {
      const trigger = page.locator('summary').filter({ hasText: title });
      const block = page.getByRole('group', { name: label });
      await expect(block).toBeHidden();
      await trigger.press('Enter');
      await expect(block).toBeVisible();

      const source = await block.locator('pre code').textContent();
      expect(source).toContain(expectedCode);
      await block.getByRole('button', { name: 'Copy' }).click();
      await expect(block.getByRole('status')).toHaveText('Copied');
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(source);

      await trigger.press('Space');
      await expect(block).toBeHidden();
    }
  });
}
