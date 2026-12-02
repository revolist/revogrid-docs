import assert from 'node:assert/strict';
import test from 'node:test';
import { createGenerator } from 'unocss';
import config from '../../../uno.config.ts';

test('UnoCSS leaves shared badge classes to the UI stylesheet', async () => {
  const uno = await createGenerator(config);
  const { css } = await uno.generate('rv-badge');
  assert.doesNotMatch(css, /\.rv-badge\s*\{/);
});
