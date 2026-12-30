import { expect, test } from '@playwright/test';

for (const failHighlighting of [false, true]) {
  test(`integration examples remain readable with highlighting ${failHighlighting ? 'unavailable' : 'available'}`, async ({
    page,
  }) => {
    if (failHighlighting) {
      await page.route(/\/[^/]*wasm[^/]*\.(?:js|mjs)(?:\?|$)/, (route) =>
        route.abort(),
      );
    }
    await page.goto('/excel-data-grid#developers', {
      waitUntil: 'domcontentloaded',
    });
    const section = page.locator('#developers');
    const sample = section.locator('.shared-code-panel');
    await expect(sample).toContainText("from '@revolist/react-datagrid'");
    for (const [framework, packageName] of [
      ['Vue', '@revolist/vue3-datagrid'],
      ['Angular', '@revolist/angular-datagrid'],
      ['JavaScript', '@revolist/revogrid'],
      ['Svelte', '@revolist/svelte-datagrid'],
      ['React', '@revolist/react-datagrid'],
    ]) {
      await section.getByRole('tab', { name: framework, exact: true }).click();
      await expect(sample).toContainText(
        framework === 'Angular' ? 'WorkbookComponent' : packageName,
      );
      const paths: Record<string, string> = {
        React: 'react',
        Vue: 'vue3',
        Angular: 'angular',
        Svelte: 'svelte',
      };
      const frameworkPath = paths[framework];
      await expect(
        section.getByRole('link', { name: /Cell templates/ }),
      ).toHaveAttribute(
        'href',
        frameworkPath
          ? `/guide/${frameworkPath}/renderer`
          : '/guide/column/cell.template',
      );
      await expect(
        section.getByRole('link', { name: /Cell editors/ }),
      ).toHaveAttribute(
        'href',
        frameworkPath ? `/guide/${frameworkPath}/editor` : '/guide/cell/editor',
      );
      await expect(
        section.getByRole('link', { name: /Plugins/ }),
      ).toHaveAttribute('href', '/guide/plugin/');
      await expect(
        section.getByRole('link', { name: /Typed events/ }),
      ).toHaveAttribute(
        'href',
        frameworkPath && frameworkPath !== 'svelte'
          ? `/guide/${frameworkPath}/#event-handling`
          : '/guide/events-guide',
      );
      await expect(section.locator('.integration__install-line')).toContainText(
        packageName,
      );
      await expect(section.locator('.integration__install-line')).toContainText(
        '@revolist/rv-pro-trial',
      );
      await expect(sample).toContainText('@revolist/rv-pro-trial');
    }
    if (!failHighlighting)
      await expect(sample.locator('.shiki .line span').first()).toBeVisible();
  });
}
