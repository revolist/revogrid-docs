import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { PRODUCT_CATALOG } from '../../../../commercial/productCatalog';
import { getDemoPageConfig } from '../../../../.vitepress/theme/demoPageLayout';
import {
  DEMO_SOURCE_REGISTRY,
  getDemoSources,
  getRegisteredDemoSourcePaths,
} from '../../../../.vitepress/theme/demoSources';

test('registers every docs demo with four real framework entries or its explicit link-only implementation', () => {
  assert.deepEqual(
    Object.keys(DEMO_SOURCE_REGISTRY).sort(),
    Object.keys(PRODUCT_CATALOG.demos).sort(),
  );
  const linkOnly = Object.entries(DEMO_SOURCE_REGISTRY)
    .filter(([, sources]) => sources === null)
    .map(([demoId]) => demoId);
  assert.deepEqual(linkOnly, ['financial-reporting']);
  for (const [demoId, frameworks] of Object.entries(DEMO_SOURCE_REGISTRY)) {
    if (frameworks === null) continue;
    assert.deepEqual(
      Object.keys(frameworks),
      ['vue', 'ts', 'react', 'angular'],
      demoId,
    );
    for (const [framework, entry] of Object.entries(frameworks)) {
      assert.ok(
        entry.files.length >= 1,
        `${demoId}/${framework} needs an entry file`,
      );
      const previewFramework = framework === 'ts' ? 'javascript' : framework;
      assert.match(
        entry.command,
        new RegExp(
          `\\bdev(?::${framework})?(?: --open '/previews/[a-z0-9-]+/${previewFramework}/'| --open '/\\?use-case=industry-[a-z-]+')?$`,
        ),
      );
      assert.match(entry.documentationUrl, /^\//);
    }
  }
});

test('financial reporting links the actual docs-local Vue implementation instead of fictitious framework examples', () => {
  assert.equal(getDemoSources('financial-reporting'), null);
  const source = new URL(
    getDemoPageConfig('financial-reporting').implementationUrl,
  );
  assert.equal(source.origin, 'https://github.com');
  assert.equal(
    source.pathname,
    '/revolist/revogrid-docs/tree/7202aa909b7414cf01a25c9af843f0f671015f0e/.vitepress/theme/components/financial-reporting',
  );
  const path = '../../../../.vitepress/theme/components/financial-reporting/';
  for (const file of [
    'FinancialReportingShowcase.vue',
    'FinancialReporting.vue',
    'finance/index.ts',
  ]) {
    assert.ok(existsSync(new URL(path + file, import.meta.url)), file);
  }
  const page = readFileSync(
    new URL('../../../../demo/financial-reporting.md', import.meta.url),
    'utf8',
  );
  assert.match(
    page,
    /components\/financial-reporting\/FinancialReportingShowcase\.vue/,
  );
  assert.match(page, /<DemoPageLayout demo-id="financial-reporting"/);
  assert.match(page, /<FinancialReportingShowcase/);
});

test('points every source panel file at an existing local source file', () => {
  for (const sourcePath of getRegisteredDemoSourcePaths()) {
    assert.equal(
      existsSync(
        new URL(`../../../../revogrid-demos/${sourcePath}`, import.meta.url),
      ),
      true,
      sourcePath,
    );
  }
});

test('registers every Grid at Scale source module under its consuming framework', () => {
  const sharedFiles = [
    'hr-age-indicator.ts',
    'hr-color-select.ts',
    'hr-company-avatar.ts',
    'hr-performance.ts',
    'hr-themes.ts',
    'hr-workspace.ts',
    'hr.columns.ts',
    'hr.data.ts',
    'hr.data.generator.ts',
    'hr.scss',
    '_demo-layout.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['grid-at-scale'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), [
    'hr.vue',
    ...sharedFiles,
    'useRandomData.ts',
  ]);
  assert.deepEqual(files('ts'), ['hr.ts', ...sharedFiles, 'hr-loading.ts']);
  assert.deepEqual(files('react'), ['hr.react.tsx', ...sharedFiles]);
  assert.deepEqual(files('angular'), ['hr.angular.ts', ...sharedFiles]);
});

test('registers every AI Agent source module under each framework', () => {
  const sharedFiles = [
    'AiAssistant.shared.ts',
    'AiAssistant.data.ts',
    'AiAssistant.actions.ts',
    'ai-assistant.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['ai-agent'][framework].files.map((file) => file.label);

  assert.deepEqual(files('vue'), ['AiAssistant.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['AiAssistant.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), ['AiAssistant.react.tsx', ...sharedFiles]);
  assert.deepEqual(files('angular'), ['AiAssistantAngular.ts', ...sharedFiles]);
});

test('registers every Project Portfolio source module under each framework', () => {
  const sharedFiles = [
    'project-portfolio.shared.ts',
    'project-portfolio.scss',
    '_demo-layout.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['project-portfolio'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), ['project-portfolio.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['project-portfolio.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), [
    'project-portfolio.react.tsx',
    ...sharedFiles,
  ]);
  assert.deepEqual(files('angular'), [
    'project-portfolio.angular.ts',
    ...sharedFiles,
  ]);
});

test('registers every Tree Data source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'tree.shared.ts',
    'tree.excel.ts',
    'tree.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['tree-data'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), ['tree.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['tree.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), ['tree.react.tsx', ...sharedFiles]);
  assert.deepEqual(files('angular'), ['tree.angular.ts', ...sharedFiles]);
});

test('registers every Advanced Filtering source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'filtering.shared.ts',
    'filtering.columns.ts',
    'filtering.config.ts',
    'filtering.data.ts',
    'filtering.structured.ts',
    'filtering.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY.filtering[framework].files.map((file) => file.label);

  assert.deepEqual(files('vue'), ['filtering.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['filtering.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), ['filtering.react.tsx', ...sharedFiles]);
  assert.deepEqual(files('angular'), ['filtering.angular.ts', ...sharedFiles]);
});

test('registers every Infinity Scroll source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'infinity-scroll.shared.ts',
    'infinity-scroll.export.ts',
    'infinity-scroll.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['infinity-scroll'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), ['infinity-scroll.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['infinity-scroll.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), [
    'infinity-scroll.react.tsx',
    ...sharedFiles,
  ]);
  assert.deepEqual(files('angular'), [
    'infinity-scroll.angular.ts',
    ...sharedFiles,
  ]);
});

test('registers every Column Collapse source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'column-collapse.shared.ts',
    'column-collapse.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['column-collapse'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), ['column-collapse.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['column-collapse.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), [
    'column-collapse.react.tsx',
    ...sharedFiles,
  ]);
  assert.deepEqual(files('angular'), [
    'column-collapse.angular.ts',
    ...sharedFiles,
  ]);
});

test('registers every Context Menu source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'data-grid-context-menu.shared.ts',
    'data-grid-context-menu.data.ts',
    'data-grid-context-menu.details.ts',
    'data-grid-context-menu.formats.ts',
    'data-grid-context-menu.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['context-menu'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), [
    'data-grid-context-menu.vue',
    ...sharedFiles,
  ]);
  assert.deepEqual(files('ts'), ['data-grid-context-menu.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), [
    'data-grid-context-menu.react.tsx',
    ...sharedFiles,
  ]);
  assert.deepEqual(files('angular'), [
    'data-grid-context-menu.angular.ts',
    ...sharedFiles,
  ]);
});

test('registers every Row Master source module under each framework', () => {
  const sharedFiles = [
    'useRandomData.ts',
    'row-master.shared.ts',
    'row-master.scss',
  ];
  const files = (framework: 'vue' | 'ts' | 'react' | 'angular') =>
    DEMO_SOURCE_REGISTRY['row-master'][framework].files.map(
      (file) => file.label,
    );

  assert.deepEqual(files('vue'), ['row-master.vue', ...sharedFiles]);
  assert.deepEqual(files('ts'), ['row-master.ts', ...sharedFiles]);
  assert.deepEqual(files('react'), ['row-master.react.tsx', ...sharedFiles]);
  assert.deepEqual(files('angular'), ['row-master.angular.ts', ...sharedFiles]);
});

test('keeps the source panel compact and expandable', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  const sourcePanel = readFileSync(
    new URL(
      '../../../../.vitepress/theme/DemoSourcePanel.vue',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(sourcePanel, /width:\s*420px;[\s\S]*?min-width:\s*420px/);
  assert.match(sourcePanel, /@media\s*\(max-width:\s*1099px\)/);
  assert.match(
    sourcePanel,
    /position:\s*absolute;[\s\S]*?z-index:\s*2;[\s\S]*?inset:\s*0/,
  );
  assert.match(sourcePanel, /aria-label="Example source code"/);
  assert.match(
    sourcePanel,
    /grid-template-rows:\s*auto auto minmax\(0, 1fr\);/,
  );
  assert.match(sourcePanel, /class="demo-source__toolbar"/);
  assert.match(
    sourcePanel,
    /demo-source__toolbar\s*\{[^}]*justify-content:\s*space-between/s,
  );
  assert.match(
    sourcePanel,
    /demo-source__header-actions\s*\{[^}]*margin-bottom:\s*6px/s,
  );
  assert.match(
    sourcePanel,
    /\.demo-source__header-actions\s+:is\(\.demo-source__fullscreen, \.demo-source__copy\)\s+:deep\(\.fa-svg-icon\)\s*\{[^}]*width:\s*15px[^}]*height:\s*15px/s,
  );
  assert.match(sourcePanel, /demo-source__close\s*\{[^}]*font-size:\s*18px/s);
  assert.match(sourcePanel, /FontAwesomeSvgIcon name="expand"/);
  assert.match(sourcePanel, /demo-source:fullscreen\s*\{[^}]*width:\s*100%/);
  assert.doesNotMatch(sourcePanel, /Use this example|demo-source-title/);
  assert.doesNotMatch(
    sourcePanel,
    /Live preview uses Vue|demo-source__code-head|current\.command/,
  );
  assert.doesNotMatch(sourcePanel, />Docs<|Open repository/);
  assert.doesNotMatch(layout, /implementation-url/);
  for (const source of [layout, sourcePanel]) {
    assert.doesNotMatch(source, /font(?:-family)?:[^;}]*Geist/);
  }
});

test('lets the implementation header action size to its label', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  assert.match(layout, /\.demo-page-github\s*\{[^}]*width:\s*auto/);
});

test('keeps demo navigation at its specified breakpoint', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(navigation, /--demo-sidebar-width,\s*276px/);
  assert.match(navigation, /background:\s*var\(--vp-c-brand-soft\)/);
  assert.match(
    readFileSync(
      new URL('../../../../.vitepress/theme/style.scss', import.meta.url),
      'utf8',
    ),
    /\.dark \.demo-page-class \.demo-nav/,
  );
  assert.match(navigation, /@media\s*\(max-width:\s*1099px\)/);
  assert.doesNotMatch(navigation, /font(?:-family)?:[^;}]*Geist/);
});

test('keeps the docs sidebar and header aligned on desktop demo pages', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  const styles = readFileSync(
    new URL('../../../../.vitepress/theme/style.scss', import.meta.url),
    'utf8',
  );

  assert.match(navigation, /\.demo-nav\s*\{[^}]*top: 0/);
  assert.match(
    navigation,
    /padding:\s*calc\(var\(--vp-nav-height\) \+ 16px\) 0 0 10px/,
  );
  assert.match(
    styles,
    /@media \(min-width: 1100px\)\s*\{[\s\S]*?body:has\(\.demo-page-class\) \.VPNavBar\.has-sidebar \.divider\s*\{[^}]*padding-left: 0/,
  );
  assert.match(
    styles,
    /body:has\(\.demo-page-class\) \.VPNavBar\.has-sidebar \.content\s*\{[^}]*padding-left: var\(--demo-sidebar-width, 276px\)/,
  );
  assert.match(
    styles,
    /body:has\(\.demo-page-class\) \.VPNavBarTitle \.title\s*\{[^}]*border-bottom: 0 !important/,
  );
  assert.match(
    styles,
    /@media \(min-width: 1100px\)\s*\{[\s\S]*?body:has\(\.demo-page-class\)\s+\.VPNavBar\.has-sidebar\s*>\s*\.wrapper\s*>\s*\.container\s*>\s*\.title\s*\{[^}]*position: absolute[^}]*left: 0[^}]*min-width: 0[^}]*max-width: none[^}]*padding: 0 32px[^}]*width: var\(--demo-sidebar-width, 276px\)/,
  );
});

test('keeps demo links hoverable', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(
    navigation,
    /\.demo-nav a:hover\s*\{[^}]*background: var\(--vp-c-default-soft\)/,
  );
});

test('releases the demo sidebar layout reservation when navigation is off-canvas', () => {
  const styles = readFileSync(
    new URL('../../../../.vitepress/theme/style.scss', import.meta.url),
    'utf8',
  );
  assert.match(
    styles,
    /@media \(max-width: 1099px\)\s*\{[\s\S]*?\.demo-page-class\s*\{[^}]*--vp-sidebar-width: 0px/,
  );
});

test('keeps tablet demo headers close to the local navigation', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  const tabletStyles = layout.match(
    /@media \(max-width: 1099px\) \{([\s\S]*?)\n\}\n@media \(max-width: 700px\)/,
  )?.[1];
  assert.ok(tabletStyles);
  assert.match(tabletStyles, /\.demo-page-layout\s*\{[^}]*padding-top:\s*16px/);
});

test('keeps the demo title in flow beside search while the sidebar is off-canvas', () => {
  const styles = readFileSync(
    new URL('../../../../.vitepress/theme/style.scss', import.meta.url),
    'utf8',
  );
  assert.match(
    styles,
    /@media \(min-width: 960px\) and \(max-width: 1099px\)\s*\{[\s\S]*?\.demo-page-class \.VPNavBar\.has-sidebar \.title\s*\{[^}]*position: static/,
  );
});

test('uses the primary text token for demo sidebar section headings', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(
    navigation,
    /\.demo-nav h2\s*\{[^}]*color: var\(--vp-c-text-1\)/,
  );
});

test('uses the primary text token for demo sidebar icons', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(
    navigation,
    /\.demo-nav a :deep\(\.fa-svg-icon\)\s*\{[^}]*color: var\(--vp-c-text-1\)/,
  );
});

test('uses the VitePress local Menu control to open mobile demo navigation', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(navigation, /class="demo-nav-trigger"/);
  assert.match(navigation, /target\.closest\('\.VPLocalNav \.menu'\)/);
  assert.match(
    navigation,
    /event\.preventDefault\(\)[\s\S]*?event\.stopImmediatePropagation\(\)[\s\S]*?open\.value = true/,
  );
});

test('locks page scrolling while the mobile demo drawer is open', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(
    navigation,
    /useScrollLock\(inBrowser \? document\.body : null\)/,
  );
  assert.match(
    navigation,
    /isPageScrollLocked\.value = isDemo\.value && isDrawer\.value && open\.value/,
  );
});

test('keeps the GitHub header action neutral on hover like Code', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  assert.match(
    layout,
    /\.demo-page-github:hover\s*\{[^}]*color: var\(--vp-c-text-1\)/,
  );
});

test('uses the site color tokens instead of a demo-specific palette', () => {
  const sources = [
    readFileSync(
      new URL(
        '../../../../.vitepress/theme/DemoPageLayout.vue',
        import.meta.url,
      ),
      'utf8',
    ),
    readFileSync(
      new URL(
        '../../../../.vitepress/theme/DemoNavigation.vue',
        import.meta.url,
      ),
      'utf8',
    ),
    readFileSync(
      new URL(
        '../../../../.vitepress/theme/DemoSourcePanel.vue',
        import.meta.url,
      ),
      'utf8',
    ),
    readFileSync(
      new URL(
        '../../../../revogrid-demos/pro-advanced-planning/src/planning.scss',
        import.meta.url,
      ),
      'utf8',
    ),
  ];
  const planning = sources.pop();
  assert.ok(planning);
  assert.match(planning, /--rv-ui-accent:\s*var\(--planning-accent\)/);
  assert.match(
    planning,
    /--revo-grid-cell-disabled-bg:\s*var\(--rv-ui-surface-sunken\)/,
  );
  for (const source of sources) {
    assert.doesNotMatch(source, /--planning-(?:accent|surface|border|text)/);
    assert.doesNotMatch(
      source,
      /#(?:008b55|00ad68|138a5b|17a66a|4f67d8|d2574a)/i,
    );
  }
});

test('badges open-source demos as Free and keeps the scale demo label concise', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(navigation, /<small v-if="item\.plan">/);
  assert.match(navigation, /planId === 'open-source'\s*\? 'Free'/);
  assert.match(
    navigation,
    /createItem\(\s*'grid-at-scale',\s*'Performance',\s*'\/demo\/grid-at-scale'/,
  );
});

test('keeps onboarding demos inside the navigation scroll region before collapsible groups', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(navigation, /class="demo-nav__pinned"/);
  assert.match(navigation, /ref="featureList"/);
  assert.match(
    navigation,
    /<nav ref="featureList">[\s\S]*?class="demo-nav__pinned"[\s\S]*?>Product demos<\/p>/,
  );
  assert.match(navigation, /class="demo-nav__group-toggle"/);
  assert.match(navigation, /:aria-expanded="isGroupExpanded\(group\)"/);
  assert.match(navigation, /revogrid-demo-navigation-expanded-groups/);
  assert.match(navigation, /scrollIntoView\(\{/);
  assert.match(
    navigation,
    /\.demo-nav\s*\{[^}]*display: flex[^}]*flex-direction: column/s,
  );
  assert.match(
    navigation,
    /\.demo-nav nav\s*\{[^}]*flex: 1[^}]*overflow: auto/s,
  );
});

test('uses the compact explorer hierarchy in demo navigation', () => {
  const navigation = readFileSync(
    new URL('../../../../.vitepress/theme/DemoNavigation.vue', import.meta.url),
    'utf8',
  );
  assert.match(navigation, />Product demos<\/p>/);
  assert.match(navigation, /new Set\(\['data-grid'\]\)/);
  assert.match(navigation, /<ShowcaseViewIcon\s+v-if="group\.productIcon"/);
  assert.match(navigation, /class="demo-nav__children"/);
  assert.doesNotMatch(navigation, /\.demo-nav__pinned a\.active/);
  assert.match(
    navigation,
    /\.demo-nav a\.active\s*\{[^}]*background: var\(--vp-c-brand-soft\)/,
  );
  assert.match(
    navigation,
    /\.demo-nav__children\s*\{[^}]*border-left: 1px solid var\(--vp-c-divider\)/,
  );
});

test('keeps planning tabs simple and leaves only working shared top actions', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  const vueSource = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-advanced-planning/src/planning.vue',
      import.meta.url,
    ),
    'utf8',
  );
  const frameworkSources = [
    vueSource,
    readFileSync(
      new URL(
        '../../../../revogrid-demos/pro-advanced-planning/src/planning.ts',
        import.meta.url,
      ),
      'utf8',
    ),
    readFileSync(
      new URL(
        '../../../../revogrid-demos/pro-advanced-planning/src/planning.react.tsx',
        import.meta.url,
      ),
      'utf8',
    ),
    readFileSync(
      new URL(
        '../../../../revogrid-demos/pro-advanced-planning/src/planning.angular.ts',
        import.meta.url,
      ),
      'utf8',
    ),
  ];
  frameworkSources.forEach((source) =>
    assert.doesNotMatch(source, /planning-demo__pro/),
  );
  assert.doesNotMatch(vueSource, /planning-demo__pro|>More</);
  assert.doesNotMatch(vueSource, /name="code"\/>Code/);
  assert.doesNotMatch(vueSource, /name="bookOpen"\/>Docs/);
  assert.match(layout, /aria-label="Code"/);
  assert.doesNotMatch(layout, /name="bookOpen"\/>Docs/);
  assert.match(layout, /name="github"\s*\/>[\s\S]*?Use in your app/);
  assert.match(
    layout,
    /demo-page-header-link\s*\{[^}]*width:\s*96px[^}]*justify-content:\s*center/,
  );
  assert.match(
    layout,
    /demo-page-header-link\s*\{[^}]*border:\s*1px solid var\(--vp-c-divider\)[^}]*background:\s*var\(--vp-c-bg\)/,
  );
  assert.doesNotMatch(layout, /v-if="demoId !== 'planning'"/);
});

test('registers every Planning source dependency for the selected framework', () => {
  const dataDirectory = 'pro-advanced-planning/src/data';
  const sharedPaths = [
    'composables/useRandomData.ts',
    ...readdirSync(
      new URL(`../../../../revogrid-demos/${dataDirectory}/`, import.meta.url),
    )
      .filter((name) => name.endsWith('.ts'))
      .map((name) => `${dataDirectory}/${name}`),
    'pro-advanced-planning/src/planning.scss',
  ];
  const planningSources = getDemoSources('planning');

  for (const framework of ['vue', 'ts', 'react', 'angular'] as const) {
    const paths = planningSources[framework].files.map((file) => file.path);
    for (const path of sharedPaths)
      assert.ok(paths.includes(path), `${framework}: ${path}`);
  }

  const vuePaths = planningSources.vue.files.map((file) => file.path);
  assert.ok(
    vuePaths.includes(
      'pro-advanced-planning/src/composables/usePlanningWorkspace.ts',
    ),
  );
  assert.ok(!vuePaths.includes('pro-advanced-planning/src/planning.tips.ts'));

  for (const framework of ['vue', 'ts', 'react', 'angular'] as const) {
    assert.ok(
      !planningSources[framework].files
        .map((file) => file.path)
        .includes('pro-advanced-planning/src/planning.tips.ts'),
    );
  }
});

test('wires native filters, search and formatting in every Planning framework', () => {
  const readPlanning = (file: string) =>
    readFileSync(
      new URL(
        `../../../../revogrid-demos/pro-advanced-planning/src/${file}`,
        import.meta.url,
      ),
      'utf8',
    );
  const vue = readPlanning('planning.vue');
  const workspace = readPlanning('composables/usePlanningWorkspace.ts');
  const ts = readPlanning('planning.ts');
  const react = readPlanning('planning.react.tsx');
  const angular = readPlanning('planning.angular.ts');
  const columns = readPlanning('data/columns.ts');
  const formatting = readPlanning('data/formatting.ts');
  const styles = readPlanning('planning.scss');

  for (const source of [workspace, ts, react, angular]) {
    assert.match(source, /AdvanceFilterPlugin,\s*FilterHeaderPlugin,/);
    assert.match(source, /DataGridFormattingPlugin/);
  }
  for (const source of [vue, ts, react, angular]) {
    assert.match(source, /Search tasks/);
    assert.match(source, /filterastchange/i);
    assert.match(source, /roworderapplied/i);
    assert.doesNotMatch(
      source,
      /toggleVisiblePlanningRows|click\.capture|onClickCapture/,
    );
  }
  assert.match(vue, /:filter\.prop="gridFilterConfig"/);
  assert.match(vue, /:column-types="gridColumnTypes"/);
  assert.match(vue, /data-grid-context-menu\.prop="planningDataGridContextMenu"/);
  assert.match(ts, /grid\.filter = filterConfigs\.grid/);
  assert.match(ts, /grid\.columnTypes = gridColumnTypes/);
  assert.match(ts, /grid\.dataGridContextMenu = createPlanningDataGridContextMenu/);
  assert.match(react, /filter=\{filterConfigs\.grid\}/);
  assert.match(react, /columnTypes=\{gridColumnTypes\}/);
  assert.match(react, /dataGridContextMenu=\{dataGridContextMenu\}/);
  assert.match(angular, /\[filter\]="gridFilterConfig"/);
  assert.match(angular, /\[columnTypes\]="gridColumnTypes"/);
  assert.match(angular, /\[dataGridContextMenu\]="planningDataGridContextMenu"/);

  assert.match(columns, /gridColumnTypes = \{[\s\S]*dropdown: ColumnDropdown/);
  assert.match(columns, /structuredFilterTypes: planningStructuredFilterTypes/);
  for (const [field, filter] of Object.entries({
    name: 'FIlTER_SELECTION',
    priority: 'FIlTER_SELECTION',
    owner: 'FIlTER_SELECTION',
    workflowStatus: 'FILTER_CHIP_BADGE_TOGGLES',
    endDate: 'FILTER_CALENDAR_RANGE',
    budget: 'FILTER_HISTOGRAM_BRUSH',
    activityAt: 'FILTER_TIME_MATRIX',
  })) {
    assert.match(
      columns,
      new RegExp(`prop: '${field}',[\\s\\S]*?filter: \\[${filter}\\]`),
      field,
    );
  }
  assert.match(
    columns,
    /\.\.\.percentDoneColumn,[^}]*filter: \[FIlTER_SLIDER\][^}]*min: 0[^}]*max: 100/,
  );
  assert.match(columns, /syncCellTemplate:\s*\{[^}]*owner: true/);
  assert.match(
    columns,
    /source: workflowEditorOptions,[^}]*syncCellTemplate: true/,
  );
  for (const preset of ['date', 'currency', 'datetime']) {
    assert.match(formatting, new RegExp(`preset: '${preset}'`));
  }
  assert.match(columns, /cellTemplate: editorSlider/);
  assert.match(formatting, /protectedColumnProps:\s*\[[^\]]*'percentDone'/);
  assert.match(
    styles,
    /planning-demo__switch button\s*\{[^}]*text-transform:\s*capitalize/,
  );
  assert.doesNotMatch(styles, /cell-header-checkbox-container/);
});

test('keeps guided steps out of the planning shell', () => {
  const layout = readFileSync(
    new URL('../../../../.vitepress/theme/DemoPageLayout.vue', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(
    layout,
    /demo-page-guide|Show guide|guidedActions|guideLayout/,
  );
});

test('aligns the Grid at Scale data source toolbar with the demo heading', () => {
  const page = readFileSync(
    new URL('../../../../demo/grid-at-scale.md', import.meta.url),
    'utf8',
  );
  assert.match(page, /\.demo-main-widget\{[^}]*padding-top:0/);
  assert.match(
    page,
    /:deep\(\.hr-toolbar\)\s*\{[^}]*margin:\s*0;[^}]*padding:\s*8px 16px;[^}]*border-bottom:\s*1px solid var\(--vp-c-divider\)/,
  );
});

test('aligns the Project Portfolio grouping controls with the demo heading', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/core-project-portfolio/src/project-portfolio.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(styles, /\.portfolio-toolbar\s*\{[\s\S]*?padding:\s*12px 0/);
});

test('extends Project Tracker actions to the demo edges', () => {
  const shell = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-project-table/src/project-tracker-styles/_shell.scss',
      import.meta.url,
    ),
    'utf8',
  );
  const responsive = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-project-table/src/project-tracker-styles/_responsive.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(
    shell,
    /\.project-grid-toolbar\s*\{[\s\S]*?padding:\s*space\(4\) 0/,
  );
  assert.match(
    responsive,
    /\.project-grid-toolbar\s*\{\s*padding:\s*space\(4\) 0/,
  );
});

test('aligns Tree Data actions with the demo edge', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-tree-data/src/tree.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(
    styles,
    /\.tree-toolbar\s*\{[^}]*justify-content:\s*space-between[^}]*flex-wrap:\s*wrap[^}]*padding:\s*14px 0/,
  );
  assert.match(
    styles,
    /\.tree-toolbar__actions\.rv-btn-group\s*\{[^}]*background:\s*var\(--rv-ui-surface-sunken\)/,
  );
});

test('aligns Advanced Filtering controls with the demo heading', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-filtering/src/filtering.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(
    styles,
    /\.order-explorer__toolbar\s*\{[\s\S]*?margin-inline:\s*0/,
  );
  assert.match(
    styles,
    /\.order-explorer__active-filters\s*\{[\s\S]*?margin-inline:\s*0/,
  );
});

test('aligns Infinity Scroll controls with the demo heading', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(styles, /\.infinity-toolbar\s*\{[\s\S]*?padding:\s*14px 0/);
});

test('lets the remote Kanban board fill the demo workspace', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-advanced-kanban/src/examples/server-loading/kanban-server-loading.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(
    styles,
    /\.kanban-server-loading\s*\{[\s\S]*?height:\s*100%[\s\S]*?grid-template-rows:\s*auto minmax\(0, 1fr\)/,
  );
  assert.match(
    styles,
    /\.kanban-server-loading__grid\s*\{[\s\S]*?height:\s*100%[\s\S]*?min-height:\s*0/,
  );
});

test('gives the Pivot field configuration panel room to avoid horizontal scrolling', () => {
  const styles = readFileSync(
    new URL(
      '../../../../revogrid-demos/pro-advanced-pivot/src/financial-pivot-header/financial-pivot-header.scss',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(
    styles,
    /\.financial-pivot-showcase \.pivot-config\s*\{[\s\S]*?--pv-cfg-width:\s*304px[\s\S]*?overflow-x:\s*hidden/,
  );
  assert.match(
    styles,
    /\.financial-pivot-showcase \.pivot-config > \*\s*\{[\s\S]*?min-width:\s*0[\s\S]*?width:\s*100%/,
  );
});

test('property booking source panels reuse the pushed Scheduler example in every framework', () => {
  for (const framework of ['vue', 'ts', 'react', 'angular'] as const) {
    const files = getDemoSources('property-booking')[framework].files;
    assert.ok(
      files[0].path.startsWith(
        'pro-advanced-scheduler/src/examples/property-booking/',
      ),
    );
    for (const name of [
      'demo.ts',
      'data.ts',
      'editor.ts',
      'icons.ts',
      'photos.ts',
      'styles.scss',
    ]) {
      assert.ok(
        files.some((file) => file.label === name),
        `${framework}: ${name}`,
      );
    }
  }
});

test('Calendar uses the multiassignment example in the scheduler submodule', () => {
  const entries = DEMO_SOURCE_REGISTRY.calendar;
  for (const entry of Object.values(entries)) {
    assert.match(
      entry.files[0].path,
      /pro-advanced-scheduler\/src\/examples\/calendar-multiassign\/CalendarMultiAssign/,
    );
    assert.ok(entry.files.some((file) => file.label === 'demo.ts'));
    assert.ok(entry.files.some((file) => file.label === 'avatars.ts'));
  }
  const page = readFileSync(
    new URL('../../../../demo/calendar.md', import.meta.url),
    'utf8',
  );
  assert.match(page, /calendar-multiassign\/CalendarMultiAssign.vue/);
  assert.match(page, /demo-id="calendar"/);
});
