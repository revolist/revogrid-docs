import { expect, test } from '@playwright/test';

for (const { width, colorScheme } of [
  { width: 320, colorScheme: 'light' },
  { width: 390, colorScheme: 'dark' },
  { width: 768, colorScheme: 'light' },
  { width: 1440, colorScheme: 'dark' },
] as const) {
  test(`coding-agent evidence is scoped and usable at ${width}px (${colorScheme})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    const hydrationErrors: string[] = [];
    page.on('console', (message) => {
      if (
        /^(warning|error)$/.test(message.type()) &&
        /hydrat/i.test(message.text())
      ) {
        hydrationErrors.push(message.text());
      }
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    if (colorScheme === 'dark') {
      await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    } else {
      await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
    }

    const section = page.locator('#coding-agents');
    await expect(
      section.getByRole('heading', {
        name: 'Build with AI agents. Backed by real tests.',
      }),
    ).toBeVisible();
    await expect(
      section.getByRole('heading', {
        name: 'AI agent benchmark — first-attempt passes in the final round',
      }),
    ).toBeVisible();
    await expect(section.locator('dt')).toHaveText([
      'Task alone',
      'Agent Skills',
      'MCP',
      'Skills + MCP',
    ]);
    await expect(section.locator('dd')).toHaveText([
      '1/4',
      '4/4',
      '4/4',
      '4/4',
    ]);
    await expect(
      section.getByText(/48 Codex submissions across three rounds/),
    ).toContainText(
      'RevoGrid Core 4.35.0: editing validation and CSV export. Passes required TypeScript, a production build and browser checks. Results are specific to these two tasks.',
    );
    const setup = section.getByRole('link', { name: 'Set up Agent Skills' });
    const evidence = section.getByRole('link', {
      name: 'Explore the benchmark',
    });
    await expect(setup).toHaveAttribute('href', '/guide/ai-agents/');
    await expect(evidence).toHaveAttribute(
      'href',
      '/blog/revogrid-ai-agent-benchmark',
    );
    await expect(
      section.getByRole('heading', { name: 'Supported coding agents' }),
    ).toBeVisible();
    const agents = section.getByRole('list', {
      name: 'Supported coding agents',
    });
    await expect(agents.getByRole('link')).toHaveText([
      'Claude Code',
      'Codex',
      'Cursor',
      'GitHub Copilot',
    ]);

    await setup.focus();
    await page.keyboard.press('Tab');
    await expect(evidence).toBeFocused();
    expect(
      await evidence.evaluate((el) => getComputedStyle(el).outlineStyle),
    ).toBe('solid');
    await page.keyboard.press('Tab');
    const firstAgent = agents.getByRole('link', { name: 'Claude Code' });
    await expect(firstAgent).toBeFocused();
    expect(
      await firstAgent.evaluate((el) => getComputedStyle(el).outlineOffset),
    ).toBe('-3px');

    const overflowing = await section
      .locator(
        '.rg-container, .rg-agent-benchmark, .rg-agent-benchmark-results > div, .rg-coding-agent-link',
      )
      .evaluateAll((elements) =>
        elements
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return (
              rect.left < -1 ||
              rect.right > innerWidth + 1 ||
              el.scrollWidth > el.clientWidth + 1
            );
          })
          .map((el) => el.className),
      );
    expect(overflowing).toEqual([]);
    expect(hydrationErrors).toEqual([]);

    await section.screenshot({
      path: test.info().outputPath('coding-agent-evidence.png'),
    });
  });
}

test('homepage keeps the AI Agents anchor and separate in-app assistant', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const hero = page.locator('.rg-hero');
  await expect(
    hero.getByRole('link', { name: 'AI Agents', exact: true }),
  ).toHaveAttribute('href', '#coding-agents');
  await expect(
    page.getByRole('heading', { name: 'Put AI to work in your grid.' }),
  ).toBeVisible();
});

test('homepage evidence links lead to the guide and canonical article', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page
    .locator('#coding-agents')
    .getByRole('link', { name: 'Explore the benchmark' })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Do RevoGrid Agent Skills and MCP help Codex?',
    }),
  ).toBeVisible();
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page
    .locator('#coding-agents')
    .getByRole('link', { name: 'Set up Agent Skills' })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'AI agent benchmark: real development tasks',
    }),
  ).toBeVisible();
  await expect(
    page.getByText(
      /This small study does not measure automatic skill discovery/,
    ),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Agent Skills or MCP?' }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'Read the benchmark and reproduce the results' })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Do RevoGrid Agent Skills and MCP help Codex?',
    }),
  ).toBeVisible();
});
