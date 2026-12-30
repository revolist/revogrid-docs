import { expect, test } from '@playwright/test';

const showcases = [
  { title: 'ERP Production Planning', slug: 'erp' },
  { title: 'Resource Planning', slug: 'resource-planning' },
  { title: 'Professional Services', slug: 'professional-services' },
];

for (const { title, slug } of showcases) {
  test(`opens ${title} from Gantt showcases and exposes its source`, async ({
    page,
  }) => {
    await page.goto('/demo/gantt');

    const navigation = page.getByRole('complementary', {
      name: 'Demo examples',
    });
    const gantt = navigation.locator('#demo-nav-group-gantt');
    await expect(
      gantt.getByRole('heading', { name: 'Showcases' }),
    ).toBeVisible();

    const showcase = gantt.getByRole('link', { name: title });
    await showcase.click();
    await expect(page).toHaveURL(new RegExp(`/demo/gantt-${slug}$`));
    await expect(showcase).toHaveAttribute('aria-current', 'page');

    if (slug === 'resource-planning') {
      await expect(page.getByLabel('Resource capacity heatmap')).toBeVisible();
      await page.getByRole('tab', { name: 'Tasks' }).click();
    }
    await expect(page.locator('.gantt-bar').first()).toBeVisible();
    const headings = page
      .locator('.demo-page-layout')
      .getByRole('heading', { level: 1 });
    await expect(headings).toHaveText([title]);

    if (slug === 'erp') {
      await expect(
        page.getByRole('searchbox', {
          name: 'Search work orders and operations',
        }),
      ).toHaveCount(0);
      await expect(
        page.getByRole('button', { name: 'Exclude conflicts' }),
      ).toHaveCount(0);
      await page.getByRole('button', { name: 'Conflict tools' }).click();
      const conflicts = page.getByRole('dialog', { name: 'Conflicts' });
      await expect(conflicts).toBeVisible();
      await conflicts
        .getByRole('button', { name: 'Close conflicts panel' })
        .click();
    }

    await page.getByRole('button', { name: 'Code', exact: true }).click();
    const source = page.getByRole('dialog', { name: 'Example source code' });
    for (const [framework, extension] of [
      ['Vue', 'vue'],
      ['JavaScript', 'ts'],
      ['React', 'react.tsx'],
      ['Angular', 'angular.ts'],
    ]) {
      await source.getByRole('tab', { name: framework, exact: true }).click();
      await expect(source.locator('option:checked')).toHaveText(
        `${slug}.${extension}`,
      );
      await expect(source.locator('.demo-source__code')).toContainText(
        'import',
      );
    }
  });
}
