import { expect, type Locator, type Page } from '@playwright/test';
import { test } from './gantt-example.fixture';

const article = '/blog/best-js-gantt-in-2026';
const dayWidth = 29;

async function dragOneDay(page: Page, bar: Locator) {
  await bar.scrollIntoViewIfNeeded();
  const box = await bar.boundingBox();
  if (!box) throw new Error('Review release bar is missing');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dayWidth, y, { steps: 10 });
  await page.mouse.up();
}

async function left(bar: Locator) {
  const box = await bar.boundingBox();
  if (!box) throw new Error('Task bar is missing');
  return box.x;
}

test('RevoGrid reschedules the dependent task and can restore the release plan', async ({
  page,
}) => {
  await page.goto(article);
  const demo = page.getByRole('region', {
    name: 'Interactive release handoff',
  });
  const review = demo.locator('.gantt-bar--task').first();
  const launch = demo.locator('.gantt-bar--task').last();
  await expect(review).toBeVisible();
  const initialLaunch = await left(launch);

  await dragOneDay(page, review);
  await expect.poll(() => left(launch)).toBeCloseTo(initialLaunch + dayWidth);
  await demo.getByRole('button', { name: 'Reset project' }).click();
  await expect.poll(() => left(launch)).toBeCloseTo(initialLaunch);
});

test('Frappe only moves the dependent task when the option is checked', async ({
  page,
}) => {
  await page.goto(article);
  const demo = page.frameLocator(
    'iframe[title="Frappe Gantt release handoff"]',
  );
  const review = demo.locator('[data-id="review"] rect.bar');
  const launch = demo.locator('[data-id="launch"] rect.bar');
  await expect(review).toBeVisible();
  const initialReview = Number(await review.getAttribute('x'));
  const initialLaunch = Number(await launch.getAttribute('x'));

  await dragOneDay(page, review);
  await expect(launch).toHaveAttribute('x', String(initialLaunch + dayWidth));
  await demo.getByRole('button', { name: 'Reset Frappe project' }).click();
  await expect(launch).toHaveAttribute('x', String(initialLaunch));

  await demo.getByRole('checkbox', { name: 'Move dependent tasks' }).uncheck();
  await dragOneDay(page, review);
  await expect(review).toHaveAttribute('x', String(initialReview + dayWidth));
  await expect(launch).toHaveAttribute('x', String(initialLaunch));
});
