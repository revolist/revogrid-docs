import { expect, test } from '@playwright/test';

test('the public trial page copies package-aware setup commands without a form', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/trial?product=gantt&demo_id=gantt-demo');

  await expect(
    page.getByRole('heading', { name: 'Try RevoGrid Gantt' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'How can we help?' }),
  ).toBeVisible();
  const contact = page.getByRole('button', { name: 'Contact us', exact: true });
  await expect(contact).toHaveAttribute('type', 'submit');
  await expect(contact).toHaveClass(/VPButton/);
  await expect(contact.locator('svg')).toHaveCount(0);

  const setup = page.getByRole('complementary', {
    name: 'Trial installation commands',
  });
  const copy = setup.getByRole('button', { name: 'Copy' });
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  await expect(setup.getByRole('status')).toHaveText('Copied');
  const copiedSetup = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiedSetup).toContain(
    'npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project',
  );
  expect(copiedSetup).toContain('npm install @revolist/gantt-trial');
  await expect(setup.locator('.shared-code-emphasis')).toHaveText(
    'npm install @revolist/gantt-trial',
  );

  const picker = page.getByRole('tablist', {
    name: 'Choose trial installation instructions',
  });
  const pivot = picker.getByRole('tab', { name: 'Pivot' });
  await pivot.press('Enter');
  await expect(pivot).toBeFocused();
  await expect(pivot).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/product=pivot&demo_id=gantt-demo/);
  await expect(
    page.getByRole('heading', { name: 'Try RevoGrid Pivot' }),
  ).toBeVisible();
  await expect(setup).toContainText('npm install @revolist/pivot-trial');
  await expect(setup.locator('.shared-code-emphasis')).toHaveText(
    'npm install @revolist/pivot-trial',
  );
  await expect(setup.getByRole('status')).toBeEmpty();
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await expect(picker.getByRole('tab', { name: 'Gantt' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(
    page.getByRole('heading', { name: 'Try RevoGrid Gantt' }),
  ).toBeVisible();
  await expect(setup).toContainText('npm install @revolist/gantt-trial');

  await picker.getByRole('tab', { name: 'Scheduler' }).click();
  const integration = page.getByRole('region', { name: 'Add it to your app' });
  await expect(
    integration.getByRole('tab', { name: 'JavaScript' }),
  ).toHaveAttribute('aria-selected', 'true');
  await integration.getByRole('tab', { name: 'React' }).click();
  await expect(integration.locator('pre code')).toContainText(
    '@revolist/react-datagrid',
  );
  await expect(integration.locator('pre code')).toContainText(
    '@revolist/rv-pro-trial',
  );
  await picker.getByRole('tab', { name: 'Kanban' }).click();
  await expect(integration.getByRole('tab', { name: 'React' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(integration.locator('pre code')).toContainText('TreeDataPlugin');
  await integration.getByRole('tab', { name: 'Svelte' }).click();
  await expect(integration.locator('pre code')).toContainText(
    "import { RevoGrid } from '@revolist/svelte-datagrid'",
  );
  await expect(
    integration.getByText('npm install @revolist/svelte-datagrid'),
  ).toBeVisible();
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
    name: 'Trial installation commands',
  });
  await expect(quickStart).toBeVisible();
  expect((await quickStart.boundingBox())!.width).toBeLessThanOrEqual(390);

  await page.getByRole('link', { name: 'Install with npm' }).press('Enter');
  await expect(page).toHaveURL(/#trial-install$/);
  await expect(quickStart).toBeFocused();

  await quickStart.getByRole('button', { name: 'Copy' }).click();
  await expect(quickStart.getByRole('alert')).toHaveText(
    'Copy is unavailable in this browser. Select the command and copy it manually.',
  );
  await expect(quickStart.getByRole('status')).toBeEmpty();
});

for (const width of [1440, 390]) {
  test(`trial setup examples and migration guidance can be opened at ${width}px`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/trial');

    const starterLink = page.getByRole('link', { name: 'Clone Trial Starter' });
    const starterButton = page.getByRole('button', {
      name: 'Run the starter locally',
    });
    await expect(starterLink).toHaveAttribute(
      'href',
      'https://github.com/revolist/revogrid-pro-trial',
    );
    const preview = page.getByLabel('Sample project tasks');
    const childTask = preview.getByText('API contracts', { exact: true });
    const branch = preview.getByRole('button').first();
    await expect(childTask).toBeVisible();
    await branch.press('Enter');
    await expect(childTask).toBeHidden();
    await branch.press('Enter');
    await expect(childTask).toBeVisible();

    const starterJump = page.getByRole('link', {
      name: 'Go to the trial starter',
    });
    await starterJump.press('Enter');
    await expect(page).toHaveURL(/#trial-starter$/);
    await expect(
      page.getByRole('region', { name: 'Run a working project' }),
    ).toBeFocused();
    await expect(starterLink).toBeVisible();
    await expect(starterButton).toBeVisible();
    await expect(starterButton).toHaveAttribute('aria-expanded', 'false');

    const viteExample = page.getByRole('region', {
      name: 'Add it to your app',
    });
    await expect(viteExample).toBeVisible();
    await expect(viteExample).toContainText('plugins: [TreeDataPlugin]');
    await viteExample.getByRole('button', { name: 'Copy' }).click();
    await expect(
      viteExample.getByRole('button', { name: 'Copied' }),
    ).toBeVisible();
    const viteSource = await viteExample.locator('pre code').textContent();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(viteSource);

    const starterCode = page.getByRole('group', { name: 'Terminal' });
    await expect(starterCode).toBeHidden();
    await starterButton.press('Enter');
    await expect(starterButton).toHaveAttribute('aria-expanded', 'true');
    const steps = page.locator('#trial-starter-instructions .landing-stepper');
    await expect(steps.getByRole('listitem')).toHaveCount(3);
    await expect(steps).toContainText('Set up Node.js');
    await expect(steps).toContainText('Try the Tree example');
    await expect(starterCode).toContainText('corepack pnpm dev');
    await starterCode.getByRole('button', { name: 'Copy' }).click();
    await expect(starterCode.getByRole('status')).toHaveText('Copied');
    const starterSource = await starterCode.locator('pre code').textContent();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(starterSource);
    await starterButton.press('Space');
    await expect(starterCode).toBeHidden();

    const migration = page
      .locator('details')
      .filter({ hasText: 'All trial imports and migration to paid packages' });
    const migrationTrigger = migration.locator('summary');
    const migrationGuide = migration.getByRole('link', {
      name: 'paid installation guide',
    });
    await expect(migrationGuide).toBeHidden();
    await migrationTrigger.press('Enter');
    await expect(migrationGuide).toBeVisible();
    await expect(migration.getByRole('listitem')).toHaveCount(5);
    await migrationTrigger.press('Space');
    await expect(migrationGuide).toBeHidden();
  });
}
