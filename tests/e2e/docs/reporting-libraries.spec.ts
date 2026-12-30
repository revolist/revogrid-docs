import ExcelJS from 'exceljs';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('a service filter never narrows the printed statement', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const lab = page.getByRole('region', { name: 'Parcel billing example' });
  const grid = lab.locator('revo-grid');
  const team = grid.locator('.rgHeaderCell').filter({ hasText: 'Team' });
  await expect(team).toBeVisible();
  if ((page.viewportSize()?.width ?? 0) >= 375) {
    await expect
      .poll(() =>
        team.evaluate(
          (cell) =>
            cell.getBoundingClientRect().right <=
            cell.closest('revo-grid')!.getBoundingClientRect().right + 1,
        ),
      )
      .toBe(true);
  }
  await lab.getByRole('button', { name: /Express/ }).press('Enter');
  await expect(lab.locator('[aria-live]')).toContainText('$105.00');
  await lab.getByRole('checkbox').check();
  await expect(lab.locator('[aria-live]')).toContainText('$81.00');
  async function exportDetails(group: string) {
    const pending = page.waitForEvent('download');
    await lab.getByRole('button', { name: `Download ${group} CSV` }).click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(`parcel-details-${group}.csv`);
    const [header, ...lines] = (
      await readFile(await file.path(), 'utf8')
    ).split('\r\n');
    expect(header).toBe('Ref,Team,Service,Cents');
    return lines;
  }
  expect(await exportDetails('Express')).toEqual([
    'S-201,Retail,Express,3600',
    'S-204,Retail,Express,2400',
    'S-205,Wholesale,Express,4500',
    'C-204,Retail,Express,-2400',
  ]);
  async function workbookRows() {
    const download = page.waitForEvent('download');
    await lab
      .getByRole('button', { name: 'Download all services XLSX' })
      .click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('parcel-all-services.xlsx');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(await file.path());
    const sheet = workbook.worksheets[0];
    return [3, 4, 5].map((row) =>
      [1, 2, 3, 4].map((col) => sheet.getCell(row, col).value),
    );
  }
  expect(await workbookRows()).toEqual([
    ['Retail', 3600, 2850, 6450],
    ['Wholesale', 4500, 4650, 9150],
    ['Grand Total', 8100, 7500, 15600],
  ]);
  const pending = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download printable HTML' }).click();
  const file = await pending;
  const html = await readFile(await file.path(), 'utf8');
  const statement = await page.context().newPage();
  await statement.setContent(html);
  await expect(statement.locator('section')).toHaveCount(2);
  await expect(statement.locator('tbody tr')).toHaveCount(8);
  await expect(statement.getByText('C-204', { exact: true })).toHaveCount(1);
  await expect(statement.getByText('Amount due $156.00')).toHaveCount(1);
  await expect(statement.getByText('Ground')).toHaveCount(4);
  const pages = statement.locator('section');
  await expect(pages.first()).toContainText('Page subtotal $90.50');
  await expect(pages.first()).not.toContainText('Amount due');
  await expect(pages.last()).toContainText('Page subtotal $65.50');
  await expect(pages.last()).toContainText('Amount due $156.00');
  await statement.emulateMedia({ media: 'print' });
  await expect(pages.last()).toHaveCSS('break-before', 'page');
  await statement.close();
  await lab.getByRole('combobox').selectOption('team');
  await expect(lab.locator('[aria-live]')).toContainText('8 lines');
  await lab.getByRole('button', { name: /Retail/ }).click();
  await expect(lab.locator('[aria-live]')).toContainText('$64.50');
  await lab.getByRole('checkbox').uncheck();
  await expect(lab.locator('[aria-live]')).toContainText('$88.50');
  await expect(lab.locator('footer')).toContainText('$180.00');
  const retail = await exportDetails('Retail');
  expect(retail.map((line) => line.split(',')[0])).toEqual([
    'S-201',
    'S-203',
    'S-204',
    'S-207',
  ]);
  expect(
    retail.reduce((sum, line) => sum + Number(line.split(',')[3]), 0),
  ).toBe(8850);
  expect(await workbookRows()).toEqual([
    ['Retail', 6000, 2850, 8850],
    ['Wholesale', 4500, 4650, 9150],
    ['Grand Total', 10500, 7500, 18000],
  ]);
  const reversed = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download printable HTML' }).click();
  const original = await readFile(await (await reversed).path(), 'utf8');
  expect(original).toContain('Amount due $180.00');
  expect(original).not.toContain('C-204');
});

test('the comparison links to all six measured exports', async ({ page }) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const root = '/benchmarks/reporting-exports/';
  const report = await page.request.get(root + 'results.json');
  const results = await report.json();
  for (const format of ['pdf', 'xlsx']) {
    const table = page.getByRole('table', {
      name: format === 'pdf' ? /PDF results/ : /Excel results/,
    });
    await expect(table.getByRole('link')).toHaveCount(3);
    for (const [name, result] of Object.entries<Record<string, number>>(
      results[format],
    )) {
      const url = root + name + '.' + format;
      const link = table.locator(`a[href="${url}"]`);
      await expect(link).toBeVisible();
      const row = table
        .getByRole('row')
        .filter({ has: page.locator(`a[href="${url}"]`) });
      const response = await page.request.get(url);
      expect(response.ok()).toBe(true);
      expect((await response.body()).length).toBe(result.bytes);
      if (format === 'pdf') {
        await expect(row).toContainText(`${result.headers}/${result.pages}`);
        await expect(row.getByRole('cell').nth(1)).toHaveText(
          Math.round(result.bytes / 1000).toLocaleString('en-US'),
        );
      } else {
        await expect(row.getByRole('cell').nth(1)).toHaveText(
          `${result.numeric}/500`,
        );
        await expect(row.getByRole('cell').nth(2)).toHaveText(
          String(result.formulas),
        );
      }
    }
  }
});

test('the performance tables show the median of each set of three exports', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const href = '/benchmarks/reporting-exports/timings.json';
  await expect(page.locator(`main a[href="${href}"]`)).toBeVisible();
  const response = await page.request.get(href);
  expect(response.ok()).toBe(true);
  const { cases } = await response.json();
  const sizes = [1000, 10000, 100000];
  const reports = {
    pdf: ['autotable', 'pdfmake', 'puppeteer'],
    xlsx: ['revogrid', 'ag-grid', 'exceljs-summary', 'exceljs'],
  };
  expect(cases).toHaveLength(21);
  for (const [format, names] of Object.entries(reports)) {
    const table = page.getByRole('table', {
      name:
        format === 'pdf' ? 'PDF generation times' : 'Excel generation times',
    });
    for (const [i, name] of names.entries()) {
      const row = table.locator('tbody tr').nth(i);
      for (const [j, size] of sizes.entries()) {
        const result = cases.find(
          (entry: { name: string; size: number }) =>
            entry.name === name && entry.size === size,
        );
        expect(result.format).toBe(format);
        expect(result.samples).toHaveLength(3);
        const times: number[] = result.samples.map(
          (sample: { ms: number }) => sample.ms,
        );
        const median = times.sort((a, b) => a - b)[1];
        expect(result.medianMs).toBe(median);
        const duration = (ms: number) =>
          ms < 1000
            ? Math.round(ms) + ' ms'
            : (ms / 1000).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }) + ' s';
        await expect(row.getByRole('cell').nth(j + 1)).toHaveText(
          duration(median),
        );
        if (size === 100000) {
          await expect(row.getByRole('cell').last()).toHaveText(
            duration(times[0]) + ' to ' + duration(times[2]),
          );
        }
      }
    }
  }
});

test('the Chromium comparison matches all 30 verified grid exports', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const href = '/benchmarks/reporting-exports/grid-timings.json';
  await expect(page.locator(`main a[href="${href}"]`)).toBeVisible();
  const response = await page.request.get(href);
  expect(response.ok()).toBe(true);
  const data = await response.json();
  expect(data.trials).toBe(5);
  expect(data.compression).toBe(false);
  expect(data.grandTotals).toBe(true);
  expect(data.pivotReport.presentation?.columnCollapse).toBeUndefined();
  expect(data.builds.revogrid.version).toBe('4.13.8');
  await expect(page.locator('main')).toContainText(
    `RevoGrid Pivot ${data.builds.revogrid.version}`,
  );
  expect(data.builds['ag-grid'].version).toBe('37.0.0');
  const table = page.getByRole('table', {
    name: 'Grid Excel exports in Chromium',
  });
  const rows = table.locator('tbody tr');
  expect(data.cases).toHaveLength(6);
  await expect(rows).toHaveCount(6);
  const [pivot, ag] = data.cases.slice(-2);
  const summary = page
    .locator('main p')
    .filter({ hasText: 'to produce the Excel file' });
  const savings = Math.round(
    100 * (1 - pivot.median.totalMs / ag.median.totalMs),
  );
  await expect(summary).toContainText(`${savings}% less time`);
  for (const { median, samples } of [pivot, ag]) {
    await expect(summary).toContainText(`${median.totalMs.toFixed(1)} ms`);
    await expect(summary).toContainText(`${median.xlsxMs.toFixed(1)} ms`);
    const times = samples.map((sample: { totalMs: number }) => sample.totalMs);
    await expect(page.locator('main')).toContainText(
      `${Math.min(...times).toFixed(1)} to ${Math.max(...times).toFixed(1)} ms`,
    );
  }
  for (const [i, result] of data.cases.entries()) {
    const size = [1000, 10000, 100000][Math.floor(i / 2)];
    expect(result.size).toBe(size);
    expect(result.name).toBe(i % 2 ? 'ag-grid' : 'revogrid');
    expect(result.samples).toHaveLength(5);
    for (const sample of result.samples) {
      expect(sample.numeric).toBe(size / 2);
      expect(sample.teamTotals).toBe(size / 4);
      expect(sample.grandTotal).toBe(size * 1950);
      expect(sample.serviceTotals).toEqual([size * 1012.5, size * 937.5]);
      expect(sample.prepareMs + sample.xlsxMs).toBeCloseTo(sample.totalMs, 1);
    }
    const median = (key: string) => {
      const values = result.samples.map((s: Record<string, number>) => s[key]);
      const middle = values.sort((a: number, b: number) => a - b)[2];
      expect(result.median[key]).toBe(middle);
      return middle;
    };
    await expect(rows.nth(i).getByRole('cell')).toHaveText([
      size.toLocaleString('en-US'),
      i % 2 ? 'AG Grid' : `Pivot ${data.builds.revogrid.version}`,
      ...['prepareMs', 'xlsxMs', 'totalMs'].map(
        (key) => median(key).toFixed(1) + ' ms',
      ),
      Math.round(median('bytes') / 1000).toLocaleString('en-US') + ' kB',
    ]);
  }
});

test('readers can shortlist reporting features without mixing up tool columns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/best-javascript-reporting-libraries');
  for (const { name, count, pair, feature, values } of [
    {
      name: 'Interactive reporting features',
      count: 5,
      pair: ['Flexmonster', 'Metabase'],
      feature: 'See source rows',
      values: ['Double-click', 'No guest drill-through'],
    },
    {
      name: 'Visual report designer features',
      count: 7,
      pair: ['Stimulsoft', 'ReportBro'],
      feature: 'Render a report',
      values: ['Browser or Node.js', 'Python'],
    },
    {
      name: 'Code-based reporting features',
      count: 5,
      pair: ['jsreport', 'ExcelJS'],
      feature: 'Schedule runs',
      values: ['Scheduler', 'App job'],
    },
  ]) {
    const table = page.getByRole('table', { name, exact: true });
    const filters = page.getByRole('group', { name: 'Filter ' + name });
    const headers = table.getByRole('columnheader');
    await expect(headers).toHaveCount(count + 1);
    await filters.getByRole('button', { name: pair[1] }).press('Enter');
    await filters.getByRole('button', { name: pair[0] }).click();
    await expect(headers).toHaveText(['Feature', ...pair]);
    const row = table.getByRole('row').filter({ hasText: feature });
    await expect(row.getByRole('cell')).toContainText(values);
    const region = page.getByRole('region', { name: name + ' comparison' });
    expect(
      await region.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await filters.getByRole('button', { name: 'All ' + count }).click();
    await expect(headers).toHaveCount(count + 1);
  }
});

test('each comparison has a matching license entry for every tool', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const main = page.getByRole('main');
  const comparisons = main.locator('.feature-comparison table');
  const licenses = main.getByRole('table', { name: /^Licensing for/ });
  await expect(comparisons).toHaveCount(3);
  await expect(licenses).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const names = await comparisons.nth(i).locator('thead a').allTextContents();
    const rows = licenses.nth(i).locator('tbody tr');
    await expect(rows).toHaveCount(names.length);
    for (const name of names) {
      const product = name === 'RevoGrid Pivot' ? 'RevoGrid' : name;
      const row = rows.filter({
        has: page.locator('td:first-child', { hasText: product }),
      });
      await expect(row).toHaveCount(1);
      await expect(row.locator('td:first-child a[href]').first()).toBeVisible();
    }
  }
});
