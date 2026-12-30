import { expect, test } from '@playwright/test';

const install = 'npx --yes --package=github:revolist/skills revogrid-setup';
const skillsOnly = 'npx skills add revolist/skills';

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
    const doc = page.locator('.vp-doc');
    await expect(doc.getByText(install, { exact: true })).toBeVisible();
    for (const [agent, flag] of [
      ['Claude Code', 'claude-code'],
      ['OpenAI Codex', 'codex'],
      ['Cursor', 'cursor'],
      ['GitHub Copilot CLI and VS Code', 'github-copilot'],
      ['Gemini CLI', 'gemini-cli'],
      ['OpenCode', 'opencode'],
    ]) {
      const row = doc.getByRole('row').filter({
        has: page.getByRole('link', { name: agent, exact: true }),
      });
      await expect(
        row.getByText(`--agent ${flag}`, { exact: true }),
      ).toBeVisible();
    }
    const command = doc.locator('pre').filter({ hasText: skillsOnly });
    await expect(command).toHaveText(skillsOnly);
    expect(
      await command.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    for (const skill of [
      'revogrid',
      'revogrid-pro',
      'revogrid-upgrade',
      'revogrid-design',
      'revogrid-pivot',
      'revogrid-gantt',
      'revogrid-scheduler',
      'revogrid-spreadsheet',
      'revogrid-kanban',
      'revogrid-reporting',
    ]) {
      await expect(
        doc.getByRole('link', { name: `Read ${skill}`, exact: true }),
      ).toHaveAttribute(
        'href',
        `https://github.com/revolist/skills/blob/main/skills/${skill}/SKILL.md`,
      );
    }
    await expect(doc.getByRole('heading', { name: 'Choose a product skill' })).toBeVisible();
    await expect(doc.getByText('Financial Reporting (preview)', { exact: true })).toBeVisible();
    await expect(doc.locator('pre').filter({ hasText: '--skill revogrid --skill revogrid-pro --skill revogrid-pivot' })).toHaveCount(1);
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

    await page.goto('/blog/coding-with-ai-revogrid', {
      waitUntil: 'domcontentloaded',
    });
    const cover = page.locator(
      '.vp-doc img[src="/blog/coding-with-ai-revogrid.webp"]',
    );
    await expect(cover).toBeVisible();
    await expect(cover).toHaveJSProperty('naturalWidth', 1280);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://rv-grid.com/blog/coding-with-ai-revogrid.webp',
    );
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
