import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { compileTemplate, parse } from 'vue/compiler-sfc';

const component = await readFile(
  new URL(
    '../../../../.vitepress/theme/ExternalHomeLinks.vue',
    import.meta.url,
  ),
  'utf8',
);
const template = parse(component).descriptor.template?.content ?? '';

async function compileRender(ssr) {
  const { code, errors } = compileTemplate({
    source: template,
    filename: 'ExternalHomeLinks.vue',
    id: 'external-home-links',
    ssr,
    ssrCssVars: [],
  });
  assert.deepEqual(errors, []);
  const resolved = code
    .replaceAll(
      '"vue/server-renderer"',
      JSON.stringify(import.meta.resolve('vue/server-renderer')),
    )
    .replaceAll('"vue"', JSON.stringify(import.meta.resolve('vue')));
  return import(
    `data:text/javascript;base64,${Buffer.from(resolved).toString('base64')}`
  );
}

test('external home link helper renders the same root on server and client', async () => {
  const [{ ssrRender }, { render }] = await Promise.all([
    compileRender(true),
    compileRender(false),
  ]);
  let html = '';
  ssrRender(
    {},
    (chunk) => {
      html += chunk;
    },
    null,
    {},
  );
  const vnode = render({}, []);
  assert.equal(typeof vnode.type, 'string');
  assert.match(html, new RegExp(`^<${vnode.type}(?:\\s|>)`));
  assert.match(html, /\shidden(?:\s|=|>)/);
});
