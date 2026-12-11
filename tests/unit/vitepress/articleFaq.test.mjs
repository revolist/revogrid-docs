import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createMarkdownRenderer } from 'vitepress';
import { compileTemplate } from 'vue/compiler-sfc';
import { articleFaq } from '../../../.vitepress/configs/articleFaq.ts';

const docs = new URL('../../../', import.meta.url);
const md = await createMarkdownRenderer(docs.pathname, {
  config(markdown) {
    markdown.use(articleFaq);
  },
});

function render(source, relativePath) {
  return md.render(source, {
    path: new URL(relativePath, docs).pathname,
    relativePath,
  });
}

test('renders article questions with the trial panel component and preserves Markdown answers', () => {
  const html = render(
    [
      '# Article',
      '## Article FAQ',
      '### Does `sort()` preserve "labels"?',
      'Yes. See [the guide](/guide/) for **examples**.',
      '',
      '- First step',
      '- Second step',
      '### How do I start?',
      'Open the demo.',
      '',
      '<ArticleCta />',
      '',
      '## Related topics',
      '### Another question?',
      'This text stays outside the FAQ.',
    ].join('\n\n'),
    'blog/example.md',
  );

  assert.match(
    html,
    /<CommercialFaq id="article-faq-panels" heading-anchor="article-faq"/,
  );
  assert.match(html, /<h2 id="article-faq"/);
  assert.match(html, /Does sort\(\) preserve \\&quot;labels\\&quot;\?/);
  assert.match(html, /anchor&quot;:&quot;how-do-i-start&quot;/);
  assert.match(
    html,
    /<template #answer-0>[\s\S]*?<a href="\/guide\/">the guide<\/a>[\s\S]*?<strong>examples<\/strong>/,
  );
  assert.match(html, /<li>[\s\S]*?First step[\s\S]*?<\/li>/);
  assert.match(html, /<\/CommercialFaq>\s*<ArticleCta\s*\/>/);
  assert.match(html, /<h3 id="another-question"/);
  assert.deepEqual(
    compileTemplate({ source: html, filename: 'example.vue', id: 'example' })
      .errors,
    [],
  );
});

test('each existing article FAQ with question headings renders as one shared panel group', () => {
  const directories = ['', 'blog/', 'compare/', 'gantt/'];
  const articles = directories.flatMap((directory) =>
    readdirSync(new URL(directory || './', docs))
      .filter((name) => name.endsWith('.md') && !name.endsWith('_feature.md'))
      .map((name) => directory + name),
  );
  let converted = 0;
  for (const relativePath of articles) {
    const source = readFileSync(new URL(relativePath, docs), 'utf8');
    if (
      !/^## (?:.* )?(?:FAQs?|Frequently asked questions)\s*\n\s*### /im.test(
        source,
      )
    )
      continue;
    const html = render(source, relativePath);
    assert.equal(
      (html.match(/<CommercialFaq id=/g) ?? []).length,
      1,
      relativePath,
    );
    converted += 1;
  }
  assert.ok(converted > 0);
});

test('keeps pages with bespoke FAQ markup out of the Markdown conversion', () => {
  const html = render(
    '## FAQ\n\n<ExistingFaq />\n\n## More\n\n### Question?',
    'example.md',
  );
  assert.doesNotMatch(html, /<CommercialFaq/);
  assert.match(html, /<ExistingFaq\s*\/>/);
});
