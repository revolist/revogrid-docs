import { expect, test } from '@playwright/test';

for (const width of [360, 390, 495]) {
  test(`HTML showcase fits at ${width}px without shrinking the text as an image`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.install();
    await page.goto('/');
    const showcase = page.locator('.hero-showcase');
    const stage = showcase.locator('.showcase-stage');
    await expect(stage).toHaveAttribute('data-showcase-view', 'grid');

    const bounds = (await showcase.boundingBox())!;
    const stageBounds = (await stage.boundingBox())!;
    const assistantBounds = (await showcase
      .locator('.showcase-assistant[inert]')
      .boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(assistantBounds.y).toBeCloseTo(
      stageBounds.y + stageBounds.height,
      1,
    );
    expect(assistantBounds.width).toBeCloseTo(stageBounds.width, 1);
    expect(assistantBounds.height).toBeLessThan(180);
    const composer = showcase.locator('.rv-ai-chat-composer');
    const viewport = showcase.locator('.rv-ai-chat-viewport');
    await expect(composer).toBeVisible();
    await expect(viewport).toBeVisible();
    await expect(composer.locator('.showcase-composer-identity')).toHaveText(
      'AI',
    );
    await expect(showcase.locator('.showcase-assistant-heading')).toBeHidden();
    expect((await composer.boundingBox())!.y).toBeLessThan(
      (await viewport.boundingBox())!.y,
    );
    expect(stageBounds.height).toBeLessThanOrEqual(440);
    const tabBounds = await showcase
      .locator('[data-showcase-tab]')
      .evaluateAll((tabs) =>
        tabs.map((tab) => ({
          top: tab.getBoundingClientRect().top,
          fits: tab.scrollWidth <= tab.clientWidth + 1,
        })),
      );
    expect(tabBounds).toHaveLength(6);
    expect(new Set(tabBounds.map((tab) => tab.top)).size).toBe(1);
    expect(tabBounds.every((tab) => tab.fits)).toBe(true);
    await expect(
      stage.getByText('Commerce API', { exact: true }),
    ).toBeVisible();
    const cell = stage.locator('.grid-sheet tbody th').first();
    await expect(cell).toHaveCSS('font-size', '12px');

    await page.clock.pauseAt(
      new Date((await page.evaluate(() => Date.now())) + 1200),
    );
    const callout = stage.getByText('Summarize selection', { exact: true });
    await expect
      .poll(
        async () => {
          await page.clock.runFor(50);
          return callout.count();
        },
        { intervals: [20] },
      )
      .toBe(1);
    await expect(callout).toBeVisible();
    const selectionLayout = await callout.evaluate((element) => {
      const sheet = element.closest('.grid-sheet')!;
      const footer = sheet
        .querySelector('.showcase-panel-foot')!
        .getBoundingClientRect();
      return {
        calloutBottom: element.getBoundingClientRect().bottom,
        footerTop: footer.top,
        footerBottom: footer.bottom,
        panelBottom: sheet.getBoundingClientRect().bottom,
      };
    });
    expect(selectionLayout.calloutBottom).toBeLessThan(
      selectionLayout.footerTop,
    );
    expect(selectionLayout.footerBottom).toBeLessThanOrEqual(
      selectionLayout.panelBottom + 1,
    );
    const calloutBounds = (await callout.boundingBox())!;
    const currentStageBounds = (await stage.boundingBox())!;
    expect(calloutBounds.y + calloutBounds.height).toBeLessThanOrEqual(
      currentStageBounds.y + currentStageBounds.height + 1,
    );

    const assistant = showcase.locator('.showcase-assistant');
    await page.clock.runFor(4500);
    await expect(assistant).toHaveAttribute('data-answer', 'true');
    await expect
      .poll(async () => (await assistant.boundingBox())!.height)
      .toBeGreaterThan(270);
    await page.clock.runFor(1650);
    const renamedCell = stage.locator('[data-grid-edited="true"]');
    await expect(renamedCell).toContainText('Mobile launch');
    expect(
      await renamedCell.evaluate((element) => {
        const scene = element
          .closest('.showcase-scene')!
          .getBoundingClientRect();
        const cell = element.getBoundingClientRect();
        return cell.top >= scene.top && cell.bottom <= scene.bottom;
      }),
    ).toBe(true);
    await expect(
      assistant.locator('.rv-ai-message--assistant').last(),
    ).toContainText('Renamed Mobile app to Mobile launch.');

    for (const [advance, view] of [
      [2450, 'pivot'],
      [6200, 'charts'],
      [6100, 'gantt'],
      [7900, 'scheduler'],
      [6700, 'kanban'],
    ] as const) {
      await page.clock.runFor(advance);
      await expect(stage).toHaveAttribute('data-showcase-view', view);
      const panels = stage
        .locator('.showcase-scene')
        .last()
        .locator('.showcase-panel');
      const clipped = await panels.evaluateAll((elements) =>
        elements
          .filter((panel) => panel.clientWidth > 0)
          .filter(
            (panel) =>
              panel.scrollWidth > panel.clientWidth + 2 ||
              panel.scrollHeight > panel.clientHeight + 2,
          )
          .map((panel) => ({
            name: panel.className,
            width: panel.clientWidth,
            scrollWidth: panel.scrollWidth,
            height: panel.clientHeight,
            scrollHeight: panel.scrollHeight,
          })),
      );
      expect(clipped, view).toEqual([]);
      if (view === 'scheduler') {
        await expect(stage.locator('.schedule-agenda li')).toHaveCount(12);
        await expect(
          stage.locator('.schedule-agenda li').first(),
        ).toBeVisible();
      }
      if (view === 'kanban') {
        const lanes = stage.locator('.board-lanes');
        await expect(lanes.locator('.board-lane')).toHaveCount(4);
        const layout = await lanes.evaluate((element) => ({
          horizontalOverflow: element.scrollWidth > element.clientWidth,
          verticalOverflow: element.scrollHeight > element.clientHeight + 1,
          laneTops: Array.from(
            element.children,
            (lane) => lane.getBoundingClientRect().top,
          ),
        }));
        expect(layout.horizontalOverflow).toBe(true);
        expect(layout.verticalOverflow).toBe(false);
        expect(new Set(layout.laneTops).size).toBe(1);
      }
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}
