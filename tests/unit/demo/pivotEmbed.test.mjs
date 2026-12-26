import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const base = '../../../revogrid-demos/pro-advanced-pivot/src/';

test('the pinned Pivot source wires report presets, view controls and the compact export menu', () => {
  const header = read(
    `${base}financial-pivot-header/financial-pivot-header.ts`,
  );
  const host = read(`${base}pivot.vue`);

  // The financial header uses the shared native-tab-enabled Dropdown and emits
  // a selection event only for a different preset. The Vue host handles it.
  assert.match(header, /h\(Dropdown<FinancialPresetId>/);
  assert.match(header, /ariaLabel: 'Financial report presets'/);
  assert.match(header, /nativeTabNavigation: true/);
  assert.match(header, /source: presets\.map\(\(preset\) => \(/);
  assert.match(
    header,
    /if \(!Array\.isArray\(value\) && value !== state\.activePreset\)\s*this\.emit\(FINANCIAL_PIVOT_PRESET_EVENT, value\)/,
  );
  assert.match(host, /@financial-pivot-preset-select="onPresetSelect"/);
  assert.match(header, /\['Pivot', false,/);
  assert.match(header, /\['Chart', true,/);
  assert.match(
    header,
    /const selected = !!state\.chartVisible === chartVisible;[\s\S]*?if \(!selected\) this\.emit\(FINANCIAL_PIVOT_ACTION_EVENT, 'chart'\)/,
  );
  assert.match(host, /@financial-pivot-action="onAction"/);
  assert.match(
    host,
    /if \(action === 'chart'\) \{\s*chartVisible\.value = !chartVisible\.value;\s*\}/,
  );
  assert.match(
    header,
    /'Configurator',\s*\(\) => this\.emit\(FINANCIAL_PIVOT_CONFIGURATOR_EVENT\),\s*'fields',\s*state\.configuratorVisible/,
  );
  assert.match(host, /@financial-pivot-configurator-toggle="toggleFields"/);
  assert.match(header, /button\.setAttribute\('aria-pressed', String\(pressed\)\)/);
  assert.match(header, /'Expand workspace'/);

  // Menu items must map to the real export actions, not merely appear as text.
  const exportEntries = header.match(
    /for \(const \[label, action\] of \[([\s\S]*?)\] as const\)/,
  );
  assert.ok(exportEntries, 'the export menu declares the action mapping');
  assert.deepEqual(
    [...exportEntries[1].matchAll(/\['([^']+)', '([^']+)'\]/g)].map(
      ([, label, action]) => [label, action],
    ),
    [
      ['Export CSV', 'export'],
      ['Export XLSX', 'export-xlsx'],
      ['Print / Save PDF', 'print'],
    ],
  );
  assert.match(header, /createControl\(document, 'summary'/);
  assert.match(header, /setIconAction\(summary, 'Export'/);
  assert.match(header, /control\.setAttribute\('aria-label', label\)/);
  assert.match(header, /exportMenu\.open = false;\s*summary\.focus\(\);\s*this\.emit\(FINANCIAL_PIVOT_ACTION_EVENT, action\)/);
  assert.match(host, /action === 'export'[^\n]*\n\s*await exportFinancialCsv/);
  assert.match(host, /action === 'export-xlsx'[^\n]*\n\s*await exportFinancialXlsx/);
  assert.match(host, /action === 'print'[^\n]*\n\s*await printFinancialPivot/);

  // Verify keyboard wiring statically, not browser execution: the Escape
  // listener closes the menu and the close handler returns focus to its summary.
  assert.match(header, /document\.addEventListener\('keydown', this\.closeExportOnEscape\)/);
  assert.match(header, /if \(event\.key !== 'Escape' \|\| !report\?\.open\) return;\s*this\.closeExportMenu\(\)/);
  assert.match(header, /report\.open = false;\s*report\.querySelector<HTMLElement>\('summary'\)\?\.focus\(\)/);
  assert.match(header, /createControl\(document, 'button', \{ type: 'button' \}\)/);

  // Pivot commit 099260379087097776935dec3dcf1053ec7bbc60 deliberately
  // removed saved-layout and Reset actions when the export menu was simplified.
  // Preserve that explicit product contract until the Pivot demo changes it.
  assert.doesNotMatch(
    header,
    /'Reset'|'Restore saved report'|'Save this report'|'Save named report'/,
  );
});

test('the demo sidebar links all focused Pivot demos', () => {
  const page = read('../../../.vitepress/configs/sidebar/en.demo.ts');
  for (const id of [
    'pivot-charts',
    'pivot-financial',
    'pivot-operations',
    'pivot-import',
    'pivot-scale',
  ]) {
    assert.match(page, new RegExp(`/demo/${id}`));
    assert.ok(
      existsSync(new URL(`../../../demo/${id}.md`, import.meta.url)),
      id,
    );
  }
});
