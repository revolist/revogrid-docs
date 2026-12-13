import { expect, test } from '@playwright/test';

const tutorialLinks = [
  [
    'kanban-performance',
    '50K-task Kanban tutorial',
    'virtualized-kanban-board-50000-tasks',
  ],
  [
    'pivot-charts',
    'Pivot Charts tutorial',
    'interactive-pivot-charts-javascript',
  ],
  [
    'filtering',
    'Advanced filtering guide',
    'advanced-data-grid-filtering-ecommerce-project-management',
  ],
] as const;

for (const [demo, label, slug] of tutorialLinks) {
  test(`${demo} tutorial fits in the code panel`, async ({ page }) => {
    const isMobile = demo !== 'pivot-charts';
    if (isMobile) await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: isMobile ? 'dark' : 'light' });
    await page.goto(`/demo/${demo}`);
    const workspace = page.locator('.demo-page-workspace');
    await expect(workspace.locator('revo-grid').first()).toBeVisible();
    const before = await workspace.boundingBox();
    const code = page.getByRole('button', { name: 'Code', exact: true });
    await code.click();
    const panel = page.getByRole('dialog', { name: 'Example source code' });
    const link = panel.getByRole('link', { name: label });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', `/blog/${slug}`);
    const bounds = await link.boundingBox();
    expect(bounds).toBeTruthy();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
    await expect(
      panel.getByRole('button', { name: 'Full screen code' }),
    ).toBeVisible();
    const tabs = panel.getByRole('tab');
    await expect(tabs.first()).toBeVisible();
    if ((await tabs.count()) > 1) {
      await tabs.nth(1).click();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    }
    await panel.getByRole('button', { name: 'Back to demo' }).click();
    await expect(panel).toBeHidden();
    await expect(code).toBeFocused();
    expect(await workspace.boundingBox()).toEqual(before);
  });
}

test('an unmapped demo has no tutorial link in the code panel', async ({
  page,
}) => {
  await page.goto('/demo/project-budget');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Example source code' });
  await expect(panel).toBeVisible();
  await expect(panel.locator('a[href^="/blog/"]')).toHaveCount(0);
});

for (const consent of ['yes', 'no'] as const) {
  test(`guide link navigation with analytics consent ${consent}`, async ({
    page,
    context,
    baseURL,
  }) => {
    await page.route('https://www.googletagmanager.com/**', (route) =>
      route.abort(),
    );
    await context.addCookies([
      {
        name: 'cookieyes-consent',
        value: `consent:yes,analytics:${consent}`,
        url: baseURL!,
      },
    ]);
    await page.goto('/guide/clipboard?source=test');
    const tutorial = page.getByRole('link', {
      name: /React inventory editor validates pasted cells/,
    });
    await tutorial.focus();
    await tutorial.press('Enter');
    await expect(page).toHaveURL(
      /\/blog\/react-spreadsheet-copy-paste-validation-undo-redo$/,
    );
    const articleClicks = () =>
      page.evaluate(() => {
        const analytics = window as Window & {
          dataLayer?: Record<string, unknown>[];
        };
        return (analytics.dataLayer ?? []).filter(
          (entry) => entry.event === 'article_link_click',
        );
      });
    const event = {
      event: 'article_link_click',
      source_page: '/guide/clipboard',
      destination_page:
        '/blog/react-spreadsheet-copy-paste-validation-undo-redo',
      placement: 'page_content',
    };
    expect(await articleClicks()).toEqual(consent === 'yes' ? [event] : []);
    await page.goBack();
    await expect(tutorial).toBeVisible();
    await tutorial.click();
    await expect(page).toHaveURL(
      /\/blog\/react-spreadsheet-copy-paste-validation-undo-redo$/,
    );
    expect(await articleClicks()).toEqual(
      consent === 'yes' ? [event, event] : [],
    );
  });
}
