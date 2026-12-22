import { expect, test } from '@playwright/test';

const install = 'npx skills add revolist/skills';

for (const width of [390, 1440]) {
  test(`Agent Skills guide and sidebar work at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const hero = page.locator('.rg-hero');
    await expect(
      hero.getByRole('link', { name: 'Try live demo' }),
    ).toBeVisible();
    await expect(
      hero.getByRole('link', { name: 'AI Agent Skills' }),
    ).toHaveCount(0);

    await page.goto('/guide/ai-agents/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.vp-doc h1')).toHaveText(
      /RevoGrid Agent Skills/,
    );
    const command = page.locator('.vp-doc pre').filter({ hasText: install });
    await expect(command).toHaveText(install);
    expect(
      await command.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    if (width < 960)
      await page.locator('button[aria-controls="VPSidebarNav"]').click();
    const sidebar = page.locator('.VPSidebar');
    await expect(sidebar.getByText('AI Agents', { exact: true })).toBeVisible();
    for (const [label, href] of [
      ['Agent Skills', '/guide/ai-agents/'],
      ['MCP Server', '/guide/mcp'],
      ['LLM Documentation', '/guide/ai-agents/llms'],
    ]) {
      const link = sidebar.getByRole('link', { name: label, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', href);
    }
    await sidebar.getByRole('link', { name: 'LLM Documentation' }).click();
    await expect(
      page.locator('.vp-doc table a[href="https://rv-grid.com/llms.txt"]'),
    ).toBeVisible();
  });
}

test('every linked framework starter includes the skill installer and a prompt', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/guide/ai-agents/', { waitUntil: 'domcontentloaded' });
  const paths = await page
    .locator('.vp-doc a[href$="#Coding-with-AI-agents"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')!));
  expect(new Set(paths).size).toBe(10);
  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#Coding-with-AI-agents')).toBeVisible();
      await expect(
        page.locator('.vp-doc pre').filter({ hasText: install }),
      ).toHaveCount(1);
      await expect(
        page
          .locator('.vp-doc blockquote')
          .filter({ hasText: /Use (the )?revogrid/i }),
      ).toBeVisible();
    });
  }
});
