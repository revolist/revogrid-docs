import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const heroSection = readFileSync(
  new URL('../../../excel-data-grid/ExcelHeroSection.vue', import.meta.url),
  'utf8',
);
const filteringSection = readFileSync(
  new URL(
    '../../../excel-data-grid/ExcelFilteringSection.vue',
    import.meta.url,
  ),
  'utf8',
);

test('uses the workbook demo in the hero and retains the filtering example', () => {
  assert.doesNotMatch(
    heroSection,
    /AdvanceFilterPlugin|heroFilterConfig|:filter=|\bfilter:/,
  );
  assert.match(heroSection, /<ExcelWorkbookDemo/);
  assert.match(filteringSection, /AdvanceFilterPlugin/);
  assert.match(filteringSection, /FilterHeaderPlugin/);
});
