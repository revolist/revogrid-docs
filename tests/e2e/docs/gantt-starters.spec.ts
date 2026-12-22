import { readFile } from 'node:fs/promises';
import { expect, type Locator } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';
import { test } from './gantt-example.fixture';

async function checkProject(demo: Locator, project: string) {
  const pending = demo.page().waitForEvent('download');
  await demo.getByRole('button', { name: 'Download project (.zip)' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('gantt-' + project + '.zip');
  const files = unzipSync(await readFile(await file.path()));
  expect(strFromU8(files['.npmrc']).trim()).toBe(
    '@revolist:registry=https://trial.rv-grid.com',
  );
  expect(strFromU8(files['src/main.ts'])).toContain('mount(');
  expect(strFromU8(files['src/style.css'])).not.toContain('../../shared');
  expect(
    strFromU8(files['src/starter.' + (project === 'react' ? 'tsx' : 'ts')]),
  ).toContain('function mount');
  expect(
    strFromU8(files[project === 'scale' ? 'src/fixture.ts' : 'src/project.ts']),
  ).toContain(
    project === 'scale'
      ? 'function createGanttBigDataSet'
      : 'function projectStorage',
  );
}

for (const framework of ['react', 'vue', 'angular']) {
  test(
    framework + ' saves a real task edit, restores it and resets the project',
    async ({ page }) => {
      await page.goto('/gantt/' + framework + '-gantt-component');
      const demo = page.getByRole('region', {
        name: 'Interactive Gantt starter',
      });
      const grid = demo.locator('revo-grid');
      const name = (value: string) =>
        grid.getByText(value, { exact: true }).first();
      const edit = async (before: string, after: string) => {
        await name(before).dblclick();
        const input = grid.locator('revogr-edit input');
        await input.fill(after);
        await input.press('Enter');
        await expect(demo.getByText('Unsaved changes.')).toBeVisible();
      };
      await expect(grid.locator('.gantt-bar--task')).toHaveCount(3);
      await checkProject(demo, framework);
      await edit('Confirm launch brief', 'Approve scope');
      // Fail one write and check the pending change survives a retry.
      await page.evaluate(() => {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (!key.startsWith('revogrid-gantt-starter-'))
            return original.call(this, key, value);
          Storage.prototype.setItem = original;
          throw new DOMException('Storage full', 'QuotaExceededError');
        };
      });
      await demo.getByText('Save project', { exact: true }).click();
      await expect(demo.getByText(/Could not save/)).toBeVisible();
      await expect(name('Approve scope')).toBeVisible();
      await demo.getByText('Save project', { exact: true }).click();
      await expect(
        demo.getByText('Project saved in this browser.'),
      ).toBeVisible();
      await edit('Approve scope', 'Discard me');
      await demo.getByText('Reload saved', { exact: true }).click();
      await expect(name('Approve scope')).toBeVisible();
      await page.reload();
      await expect(name('Approve scope')).toBeVisible();
      await demo.getByText('Reset sample').click();
      await expect(name('Confirm launch brief')).toBeVisible();
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(
        demo.getByText('Save project', { exact: true }),
      ).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
    },
  );
}

test('scale project jumps across the task list and timeline', async ({
  page,
}) => {
  await page.goto('/gantt/javascript-gantt-large-datasets');
  const demo = page.getByRole('region', { name: 'Interactive Gantt starter' });
  const grid = demo.locator('revo-grid');
  await expect(grid.locator('.gantt-bar--task').first()).toBeVisible();
  await checkProject(demo, 'scale');
  for (const name of ['Task 5,000', 'Task 10,000', 'Task 1']) {
    await demo.getByRole('button', { name, exact: true }).click();
    await expect(grid.getByText(name, { exact: true }).first()).toBeVisible();
    await expect(
      grid.locator('.gantt-bar--task').filter({ hasText: name }).first(),
    ).toBeInViewport();
  }
});
