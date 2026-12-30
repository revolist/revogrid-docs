import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';
import { test } from './gantt-example.fixture';

for (const framework of ['JavaScript', 'React', 'Vue', 'Angular']) {
  test(
    framework + ' resource planner compares capacity, dates and assignments',
    async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/gantt/resource-planning');
      const demo = page.getByRole('region', {
        name: 'Interactive resource Gantt planner',
      });
      const button = (name: string) =>
        demo.getByRole('button', { name, exact: true });
      const grid = demo.locator('.rp-grid revo-grid');
      const report = demo
        .getByRole('region', { name: 'Lab workload' })
        .locator('revo-grid');
      const segment = (name: string) =>
        demo.getByRole('radio', { name, exact: true });
      const verifySchedule = async (start: string, finish: string) => {
        await expect
          .poll(() =>
            grid.evaluate(async (element) => {
              const plugins = await (
                element as HTMLRevoGridElement
              ).getPlugins();
              const gantt = plugins.find(
                (plugin) => 'getScheduledTasks' in plugin,
              ) as import('@revolist/gantt').GanttPlugin | undefined;
              const task = gantt
                ?.getScheduledTasks()
                .find((item) => item.id === 'northstar');
              return [task?.startDate.slice(0, 10), task?.endDate.slice(0, 10)];
            }),
          )
          .toEqual([start, finish]);
      };
      const picker = demo.getByRole('radio', { name: framework, exact: true });
      await picker.click();
      await expect(picker).toHaveAttribute('aria-checked', 'true');
      await expect(
        page.locator('.vp-doc p').filter({ hasText: /^:::+$/ }),
      ).toHaveCount(0);
      await expect(
        grid.getByText('Lab A', { exact: true }).first(),
      ).toBeVisible();
      await expect(demo.locator('[data-peak]')).toHaveText('175%');
      await expect(
        grid.locator(
          '[data-gantt-resource-id="lab-a"][data-gantt-resource-date="2026-09-29"]',
        ),
      ).toHaveText('175%');
      await verifySchedule('2026-09-29', '2026-10-01');
      await expect(report.locator('.rp-over')).toHaveCount(3);
      await expect(report.getByText('58 / 80', { exact: true })).toBeVisible();
      await expect
        .poll(() =>
          grid
            .locator('img')
            .evaluateAll(
              (imgs) =>
                imgs.filter((img) => img.complete && img.naturalWidth > 0)
                  .length,
            ),
        )
        .toBeGreaterThanOrEqual(2);
      await segment('Daily').press('ArrowRight');
      await expect(segment('Weekly')).toBeChecked();
      await expect(report.locator('.rp-over')).toContainText('58 / 40');
      await segment('Daily').click();
      const project = page.waitForEvent('download');
      await button('Download project (.zip)').click();
      const zip = await project;
      expect(zip.suggestedFilename()).toBe(
        'resource-gantt-' + framework.toLowerCase() + '.zip',
      );
      const files = unzipSync(await readFile(await zip.path()));
      expect(strFromU8(files['.npmrc']).trim()).toBe(
        '@revolist:registry=https://trial.rv-grid.com',
      );
      for (const file of [
        'planner.ts',
        'report.ts',
        'noah.webp',
        'maya.webp',
        'model.ts',
        'planner.css',
        'index.html',
        'package.json',
      ]) {
        expect(
          Object.keys(files).some((path) => path.endsWith(file)),
        ).toBeTruthy();
      }
      await segment('Resources').press('ArrowRight');
      await expect(segment('Tasks')).toBeChecked();
      await expect(grid.locator('.gantt-bar--task')).toHaveCount(2);
      await segment('Resources').click();
      await button('Move to Oct 5').click();
      await verifySchedule('2026-10-05', '2026-10-07');
      await expect(demo.locator('[data-finish]')).toHaveText('Oct 1 → Oct 7');
      await expect(demo.locator('[data-peak]')).toHaveText('175% → 100%');
      await expect(demo.locator('[data-overload]')).toHaveText('3 → 0');
      await button('Reset').click();
      await button('Reassign to Lab B').click();
      await verifySchedule('2026-09-29', '2026-10-01');
      await expect(demo.locator('[data-finish]')).toHaveText('Oct 1');
      await expect(demo.locator('.rp-status')).toContainText('Lab B');
      await expect(demo.locator('[data-peak]')).toHaveText('175% → 100%');
      await segment('Weekly').click();
      const pending = page.waitForEvent('download');
      await button('Download CSV').click();
      const csv = await readFile(await (await pending).path(), 'utf8');
      expect(csv).toContain('Lab B,2026-09-28,2026-10-02,18,40,45.00');
      expect(csv).toContain('Lab A,2026-09-28,2026-10-02,40,40,100.00');
      await segment('Monthly').click();
      await expect(report.getByRole('columnheader')).toHaveCount(4);
      await segment('Daily').click();
      await button('Reset').click();
      await demo.getByLabel('Auto-level').check();
      await verifySchedule('2026-10-05', '2026-10-07');
      await expect(demo.locator('[data-peak]')).toHaveText('175% → 100%');
      await expect(demo.locator('[data-overload]')).toHaveText('3 → 0');
      await button('Reset').click();
      await expect(demo.locator('[data-peak]')).toHaveText('175%');
      const handle = demo.getByText('Drag Northstar', { exact: true });
      const target = demo.locator('[data-date="2026-10-02"][data-lab="lab-b"]');
      await report.scrollIntoViewIfNeeded();
      await handle.hover();
      await page.mouse.down();
      const bounds = (await target.boundingBox())!;
      await page.mouse.move(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
        { steps: 16 },
      );
      await page.mouse.up();
      await expect(demo.locator('.rp-status')).toContainText(
        'Lab B · Oct 2–Oct 6',
      );
      await verifySchedule('2026-10-02', '2026-10-06');
      await expect(target).toContainText('6 / 8');
      await demo.locator('select[data-start]').selectOption('2026-09-29');
      await demo.locator('select[data-lab]').selectOption('lab-a');
      await button('Apply').click();
      await expect(demo.locator('[data-peak]')).toHaveText('175%');
      await page.setViewportSize({ width: 390, height: 844 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      expect(errors).toEqual([]);
    },
  );
}

test('uses the shared demo background and white grid surfaces in light mode', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'light'),
  );
  await page.goto('/gantt/resource-planning');
  const panel = page.getByRole('region', {
    name: 'Interactive resource Gantt planner',
  });
  await expect(panel.locator('revo-grid')).toHaveCount(2);
  await expect(panel).toHaveCSS('background-color', 'rgb(246, 246, 252)');
  for (const grid of await panel.locator('revo-grid').all()) {
    await expect(grid).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  }
  await page
    .getByRole('switch', { name: /Appearance|dark theme/ })
    .first()
    .click();
  await expect(panel.locator('revo-grid[theme="darkCompact"]')).toHaveCount(2);
  await expect(panel.locator('.rp-workload .rp-over')).toHaveCount(3);
});
