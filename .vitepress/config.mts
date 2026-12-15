import { createRequire } from 'node:module';
import { fileURLToPath, URL } from 'node:url';
import {
  type DefaultTheme,
  defineConfig,
  type HeadConfig,
  type UserConfig,
} from 'vitepress';
import svgLoader from 'vite-svg-loader';
import { navbarEn } from './configs/navbar/index.ts';
import { sidebarEn } from './configs/sidebar/index.ts';
import dotenv from 'dotenv';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tabsMarkdownPlugin } from 'vitepress-plugin-tabs';
import { containerPreview } from './plugin.preview.ts';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import markdownItAttrs from 'markdown-it-attrs';
import type MarkdownIt from 'markdown-it';
import { createStructuredDataHead } from './configs/structuredData.ts';
import { prepareBlogFrontmatter } from './configs/blogSeo.ts';
import { guideDescriptions } from './configs/guideDescriptions.ts';
import { articleFaq } from './configs/articleFaq.ts';
import {
  resolveCommercialFaqs,
  type CommercialFaqKey,
} from '../commercial/productCatalog.ts';
import UnoCSS from 'unocss/vite';

dotenv.config();

const ssrGlobal = globalThis as typeof globalThis & {
  Element?: typeof Element;
  HTMLElement?: typeof HTMLElement;
};

ssrGlobal.Element ??= class Element {};
ssrGlobal.HTMLElement ??= class HTMLElement extends ssrGlobal.Element {};

const rControl = /[\u0000-\u001f]/g;
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g;
const rCombining = /[\u0300-\u036F]/g;

/**
 * Default slugification function
 */
export const slugify = (str: string): string =>
  str
    .normalize('NFKD')
    // Remove accents
    .replace(rCombining, '')
    // Remove control characters
    .replace(rControl, '')
    // Replace special characters
    .replace(rSpecial, '-')
    // ensure it doesn't start with a number
    .replace(/^(\d)/, '_$1');

const mermaidMarkdownPlugin = (md: MarkdownIt) => {
  const fence = md.renderer.rules.fence?.bind(md.renderer.rules);

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const language = token.info.trim();

    if (language === 'mermaid' || language === 'mmd') {
      const id = `mermaid-${idx}`;
      const graph = encodeURIComponent(token.content);
      return `<ClientOnly><Mermaid id="${id}" graph="${graph}" /></ClientOnly>`;
    }

    return fence
      ? fence(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
  };
};

const revogridProWorkspaceRoot = process.env.REVOGRID_PRO_WORKSPACE_ROOT
  ? path.resolve(process.env.REVOGRID_PRO_WORKSPACE_ROOT)
  : path.resolve(import.meta.dirname, '../../..');
const revogridDemosRoot = path.resolve(
  import.meta.dirname,
  '../revogrid-demos',
);
const excelWorkbookRoot =
  path.join(revogridDemosRoot, 'pro-excel-workbook') + path.sep;
const revogridDemoDataSuffix = '.revogrid-demo-source.ts';
const localProPackageRoot = path.resolve(
  revogridProWorkspaceRoot,
  'packages/pro',
);
const standaloneProductNames = [
  'gantt',
  'kanban',
  'pivot',
  'scheduler',
] as const;
// Opt in when developing against an unreleased workspace; otherwise use the
// installed package versions in both development and production.
const useLocalProPackages = process.env.REVOGRID_USE_LOCAL_PACKAGES === '1';
const localSchedulerRoot = path.resolve(
  revogridProWorkspaceRoot,
  'packages/scheduler/dist',
);
// In local development, use a built workspace scheduler when available. The
// published package remains the fallback for standalone docs and site builds.
const useLocalScheduler =
  useLocalProPackages ||
  (process.env.NODE_ENV !== 'production' &&
    existsSync(path.join(localSchedulerRoot, 'scheduler.js')) &&
    existsSync(path.join(localSchedulerRoot, 'scheduler.css')));
const localSchedulerAliases =
  useLocalScheduler && !useLocalProPackages
    ? [
        {
          find: /^@revolist\/scheduler\/styles\.css$/,
          replacement: path.join(localSchedulerRoot, 'scheduler.css'),
        },
        {
          find: /^@revolist\/scheduler$/,
          replacement: path.join(localSchedulerRoot, 'scheduler.js'),
        },
      ]
    : [];
const localProPackageAliases = useLocalProPackages
  ? [
      {
        find: /^@revolist\/charts$/,
        replacement: path.resolve(
          revogridProWorkspaceRoot,
          'packages/charts/dist/index.js',
        ),
      },
      {
        find: /^@revolist\/charts\/catalog$/,
        replacement: path.resolve(
          revogridProWorkspaceRoot,
          'packages/charts/dist/catalog/index.js',
        ),
      },
      {
        find: /^@revolist\/revogrid-pro\/(?:styles\.css|dist\/revogrid-pro\.css)$/,
        replacement: path.resolve(localProPackageRoot, 'dist/revogrid-pro.css'),
      },
      {
        find: /^@revolist\/revogrid-pro(?:\/worksheet-tabs)?$/,
        replacement: path.resolve(localProPackageRoot, 'dist/revogrid-pro.js'),
      },
      ...standaloneProductNames.flatMap((productName) => {
        const packageRoot = path.resolve(
          revogridProWorkspaceRoot,
          `packages/${productName}`,
        );

        return [
          {
            find: new RegExp(`^@revolist/${productName}/styles\\.css$`),
            replacement: path.resolve(packageRoot, `dist/${productName}.css`),
          },
          {
            find: new RegExp(`^@revolist/${productName}$`),
            replacement: path.resolve(packageRoot, `dist/${productName}.js`),
          },
        ];
      }),
    ]
  : [];

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const siteUrl = trimTrailingSlash(
  process.env.DOCS_SITE_URL || 'https://rv-grid.com',
);

const siteHostname = (value: string): string | undefined => {
  try {
    return new URL(value).hostname;
  } catch {
    return undefined;
  }
};

const truthyEnv = (value: string | undefined): boolean =>
  value === '1' || value === 'true' || value === 'yes';

const archiveHostnames = new Set(['v3.rv-grid.com']);
const isArchiveBuild =
  truthyEnv(process.env.DOCS_ARCHIVE) ||
  archiveHostnames.has(siteHostname(siteUrl) || '');
const canonicalSiteUrl = trimTrailingSlash(
  process.env.DOCS_CANONICAL_SITE_URL ||
    (isArchiveBuild ? 'https://rv-grid.com' : siteUrl),
);

const cleanPagePath = (relativePath: string): string => {
  const withoutExtension = relativePath.replace(/\.md$/, '');

  if (withoutExtension === 'index') {
    return '/';
  }

  if (withoutExtension.endsWith('/index')) {
    return `/${withoutExtension.replace(/\/index$/, '/')}`;
  }

  return `/${withoutExtension}`;
};

const pageUrl = (relativePath: string, baseUrl = canonicalSiteUrl): string =>
  `${baseUrl}${cleanPagePath(relativePath)}`;

const normalizeTitle = (title: string): string =>
  title.endsWith(' | RevoGrid') ? title : `${title} | RevoGrid`;

const hasHeadEntry = (
  head: HeadConfig[] | undefined,
  tag: string,
  attrName: string,
  attrValue: string,
): boolean =>
  Boolean(
    head?.some(([headTag, attrs]) => {
      if (headTag !== tag || !attrs) return false;
      return attrs[attrName] === attrValue;
    }),
  );

const headMetaContent = (
  head: HeadConfig[] | undefined,
  attrName: 'name' | 'property',
  attrValue: string,
): string | undefined => {
  const entry = head?.find(([tag, attrs]) => {
    if (tag !== 'meta' || !attrs) return false;
    return attrs[attrName] === attrValue && typeof attrs.content === 'string';
  });

  return entry?.[1]?.content as string | undefined;
};

const archiveControlledHead = (
  head: HeadConfig[] | undefined,
): HeadConfig[] | undefined => {
  if (!isArchiveBuild || !head) {
    return head;
  }

  return head.filter(([tag, attrs]) => {
    if (!attrs) return true;

    if (
      tag === 'meta' &&
      (attrs.name === 'robots' || attrs.name === 'googlebot')
    ) {
      return false;
    }

    return true;
  });
};

const require = createRequire(import.meta.url);
let hasPdfJs = false;
try {
  require.resolve('pdfjs-dist/build/pdf.mjs');
  hasPdfJs = true;
} catch {
  // PDF viewer support is optional.
}

const sitemapAliases = new Set(['demo/hr', 'demo/planning', 'pro/ai']);

const config: UserConfig<DefaultTheme.Config> = {
  // Test servers must not overwrite a running developer server's optimized dependencies.
  cacheDir: path.resolve(
    import.meta.dirname,
    'cache',
    process.env.DOCS_E2E ? 'e2e' : 'dev',
  ),
  ...(isArchiveBuild
    ? {}
    : {
        sitemap: {
          hostname: siteUrl,
          transformItems(items) {
            return items.filter(
              (item) =>
                !sitemapAliases.has(item.url) &&
                !item.url.includes('pivot/landing') &&
                !/^\/?(?:tests|output)\//.test(item.url),
            );
          },
        },
      }),
  cleanUrls: true,
  vue: {
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag === 'financial-pivot-header',
      },
    },
  },
  title: 'RevoGrid',
  appearance: 'dark',
  description:
    'Data Grid Library on steroids for Vue, Angular, React, Svelte and JS',

  markdown: {
    theme: {
      dark: 'one-dark-pro',
      light: 'github-light',
    },

    attrs: {
      leftDelimiter: '%{',
      rightDelimiter: '}%',
    },

    anchor: {
      slugify,
    },
    languageAlias: {
      pnpm: 'js',
      npm: 'js',
      yarn: 'js',
      bun: 'js',
    },
    config(md) {
      md.use(mermaidMarkdownPlugin);
      md.use(tabsMarkdownPlugin);
      md.use(containerPreview);
      md.use(guideDescriptions);
      md.use(markdownItAttrs, {
        // optional, these are default options
        leftDelimiter: '{',
        rightDelimiter: '}',
        allowedAttributes: [], // empty array = all attributes are allowed
      });
      md.use(articleFaq);
    },
  },
  head: [
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    [
      'link',
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    ],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=optional',
      },
    ],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }],
    [
      'meta',
      { property: 'og:image', content: 'https://rv-grid.com/og-image.jpg' },
    ],
    [
      'meta',
      { property: 'og:image:alt', content: 'RevoGrid data grid interface' },
    ],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'RevoGrid Documentation' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],

    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    [
      'meta',
      { name: 'twitter:image', content: 'https://rv-grid.com/og-image.jpg' },
    ],
    [
      'meta',
      { name: 'twitter:image:alt', content: 'RevoGrid data grid interface' },
    ],
    ['meta', { name: 'twitter:site', content: '@RevoGrid' }],

    [
      'script',
      {},
      `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-T7JNJDXW');`,
    ],
  ],
  transformPageData(pageData) {
    const frontmatter = pageData.frontmatter;
    const commercialFaqKeys = (frontmatter.commercialFaqKeys ??
      []) as CommercialFaqKey[];
    const authoredFaq = frontmatter.faq as
      | { heading?: string; items?: Array<{ q?: string; a?: string }> }
      | undefined;
    const nestedFaq = (
      frontmatter.ganttLanding as
        | { faq?: { items?: Array<{ q?: string; a?: string }> } }
        | undefined
    )?.faq;
    const generatedFaqs = resolveCommercialFaqs(commercialFaqKeys);
    const baseItems = authoredFaq?.items ?? nestedFaq?.items ?? [];
    const generatedQuestions = new Set(generatedFaqs.map((item) => item.q));

    if (generatedFaqs.length || baseItems.length) {
      frontmatter.faq = {
        ...authoredFaq,
        items: [
          ...baseItems.filter(
            (item) => !item.q || !generatedQuestions.has(item.q),
          ),
          ...generatedFaqs,
        ],
      };
    }

    prepareBlogFrontmatter(
      frontmatter,
      pageData.relativePath,
      canonicalSiteUrl,
    );

    if (!isArchiveBuild) {
      return;
    }

    frontmatter.head = archiveControlledHead(
      frontmatter.head as HeadConfig[] | undefined,
    );
  },
  transformHead({ pageData, siteData }) {
    const frontmatter = pageData.frontmatter;
    const head = frontmatter.head as HeadConfig[] | undefined;
    const title = normalizeTitle(
      frontmatter.title || pageData.title || siteData.title,
    );
    const description =
      frontmatter.description ||
      headMetaContent(head, 'name', 'description') ||
      siteData.description;
    const url = pageUrl(pageData.relativePath);
    const dynamicHead: HeadConfig[] = [];

    if (!hasHeadEntry(head, 'link', 'rel', 'canonical')) {
      dynamicHead.push(['link', { rel: 'canonical', href: url }]);
    }

    if (!hasHeadEntry(head, 'meta', 'property', 'og:title')) {
      dynamicHead.push(['meta', { property: 'og:title', content: title }]);
    }

    if (!hasHeadEntry(head, 'meta', 'property', 'og:description')) {
      dynamicHead.push([
        'meta',
        { property: 'og:description', content: description },
      ]);
    }

    if (!hasHeadEntry(head, 'meta', 'property', 'og:url')) {
      dynamicHead.push(['meta', { property: 'og:url', content: url }]);
    }

    if (!hasHeadEntry(head, 'meta', 'name', 'twitter:title')) {
      dynamicHead.push(['meta', { name: 'twitter:title', content: title }]);
    }

    if (!hasHeadEntry(head, 'meta', 'name', 'twitter:description')) {
      dynamicHead.push([
        'meta',
        { name: 'twitter:description', content: description },
      ]);
    }

    if (isArchiveBuild) {
      dynamicHead.push(['meta', { name: 'robots', content: 'noindex,follow' }]);
      dynamicHead.push([
        'meta',
        { name: 'googlebot', content: 'noindex,follow' },
      ]);
    }

    dynamicHead.push(
      ...createStructuredDataHead({
        siteUrl: canonicalSiteUrl,
        relativePath: pageData.relativePath,
        title,
        faq: frontmatter.faq as
          | { items?: Array<{ q?: string; a?: string }> }
          | undefined,
      }),
    );

    return dynamicHead;
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config

    logo: {
      src: '/logo.svg?skipsvgo',
      alt: 'RevoGrid',
    },
    outline: [2, 3],

    footer: {
      message: `RevoGrid is a powerful data grid library made by <a href="https://revolist.eu/" target="_blank">Revolist OU</a>. Copyright © 2017-present.`,
      items: [
        {
          title: 'Product',
          links: [
            {
              link: '/',
              text: 'Overview',
            },
            {
              link: '/excel-data-grid',
              text: 'Excel Data Grid',
            },
            {
              link: '/charts/',
              text: 'JavaScript Charts',
            },
            {
              link: '/pro/feature-table',
              text: 'Features',
            },
            {
              link: '/pricing',
              text: 'Pricing',
            },
            {
              link: '/pro/',
              text: 'RevoGrid Pro',
            },
          ],
        },
        {
          title: 'Resources',
          links: [
            {
              link: '/guide/',
              text: 'Docs',
            },
            {
              link: '/demo/',
              text: 'Demos',
            },
            {
              link: '/compare/',
              text: 'Comparisons',
            },
            {
              link: '/blog/',
              text: 'Blog',
            },
          ],
        },
        {
          title: 'Company',
          links: [
            {
              link: 'https://revolist.eu/about-us/',
              text: 'About us',
            },
            {
              link: 'https://revolist.eu/services/',
              text: 'Services',
            },
          ],
        },
        {
          title: 'Legal',
          links: [
            {
              link: '/pro/policies/license',
              text: 'License',
            },
            {
              link: '/pro/policies/privacy',
              text: 'Privacy',
            },
            {
              link: '/pro/policies/terms',
              text: 'Terms',
            },
            {
              link: '/pro/policies/security',
              text: 'Security',
            },
            {
              link: '/pro/policies/3rdparty',
              text: 'Third-Party Libraries',
            },
          ],
        },
      ],
    },

    editLink: {
      pattern: 'https://github.com/revolist/revogrid-docs/edit/main/:path',
      text: 'Suggest changes',
    },

    search: {
      provider: 'algolia',
      options: {
        appId: 'A7AL1RN49F',
        apiKey: '32c3895410dbd2626a07c065d0e88bec',
        indexName: 'RevoGrid',
      },
    },
    nav: navbarEn,

    sidebar: sidebarEn,
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData(source: string, filename: string) {
            if (filename !== path.join(excelWorkbookRoot, 'src/workbook.scss'))
              return source;
            // Keep the standalone demo's document styles inside the workbook.
            return source.replace(/^body\s*\{/m, '.northstar {');
          },
        },
      },
    },
    oxc: {
      jsx: {
        runtime: 'automatic',
      },
    },
    plugins: [
      {
        name: 'revogrid-published-demo-trial',
        enforce: 'pre',
        resolveId(source, importer) {
          if (useLocalProPackages || !importer) return null;
          const workbookSource = importer.startsWith(excelWorkbookRoot);
          const workbookRoute = importer.includes('/demo/excel-workbook.md');
          if (
            (workbookSource || workbookRoute) &&
            /^@revolist\/revogrid-pro(?:\/(?:worksheet-tabs|styles\.css))?$/.test(
              source,
            )
          ) {
            return this.resolve(
              source.replace('revogrid-pro', 'rv-workbook-trial'),
              importer,
              {
                skipSelf: true,
              },
            );
          }
          if (
            source === '@revolist/revogrid-pro' &&
            importer.startsWith(
              path.join(revogridDemosRoot, 'pro-ai-agent') + path.sep,
            )
          ) {
            return this.resolve('@revolist/rv-pro-trial', importer, {
              skipSelf: true,
            });
          }
          if (
            source === '@revolist/revogrid-pro/styles.css' &&
            importer.includes('/demo/ai-agent.md')
          ) {
            return this.resolve('@revolist/rv-pro-trial/styles.css', importer, {
              skipSelf: true,
            });
          }
          return null;
        },
      },
      {
        // VitePress reserves `*.data.ts` for content loaders. Demo datasets are
        // regular source modules, so resolve them under a non-reserved filename.
        name: 'revogrid-demo-data-source',
        enforce: 'pre',
        resolveId(source, importer) {
          if (!source.endsWith('.data') && !source.endsWith('.data.ts'))
            return null;

          let resolvedSourcePath: string | null = null;
          if (source.startsWith('@revogrid-demos/')) {
            resolvedSourcePath = path.resolve(
              revogridDemosRoot,
              source.slice('@revogrid-demos/'.length),
            );
          } else if (source.startsWith(revogridDemosRoot)) {
            resolvedSourcePath = source;
          } else if (importer?.startsWith(revogridDemosRoot)) {
            resolvedSourcePath = path.resolve(path.dirname(importer), source);
          }

          const sourcePath = resolvedSourcePath?.replace(/\.ts$/, '');
          return sourcePath ? `${sourcePath}${revogridDemoDataSuffix}` : null;
        },
        async load(id) {
          if (!id.endsWith(revogridDemoDataSuffix)) return null;

          const sourcePath = `${id.slice(0, -revogridDemoDataSuffix.length)}.ts`;
          this.addWatchFile(sourcePath);
          return readFile(sourcePath, 'utf8');
        },
      },
      {
        name: 'inject-gtm-noscript',
        transformIndexHtml(html) {
          return html.replace(
            /<body([^>]*)>/,
            `<body$1>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T7JNJDXW"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`,
          );
        },
      },
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      }),
      UnoCSS({
        configFile: path.resolve(import.meta.dirname, '../uno.config.ts'),
      }),
      svgLoader(),
    ],
    ssr: {
      noExternal: [
        '@revolist/charts',
        'element-plus',
        '@revolist/revogrid-pro',
        '@revolist/gantt',
        '@revolist/kanban',
        '@revolist/pivot',
        '@revolist/scheduler',
        '@revolist/revogrid-column-date',
        '@revolist/revogrid-column-numeral',
        '@revolist/revogrid-column-select',
      ],
    },
    build: {
      rollupOptions: { external: hasPdfJs ? [] : [/^pdfjs-dist(?:\/|$)/] },
      sourcemap: false,
    },
    optimizeDeps: {
      include: [
        'shiki',
        'shiki/wasm',
        ...(useLocalProPackages
          ? []
          : [
              '@revolist/revogrid-pro',
              '@revolist/rv-workbook-trial',
              '@revolist/rv-workbook-trial/worksheet-tabs',
              '@revolist/gantt',
              '@revolist/kanban',
              '@revolist/pivot',
              ...(useLocalScheduler ? [] : ['@revolist/scheduler']),
            ]),
        '@braintree/sanitize-url',
        'dayjs',
        'debug',
        'exceljs',
        'cytoscape-cose-bilkent',
        'cytoscape',
        'numeral',
      ], // List of node modules to include in bundling
      ...(useLocalProPackages
        ? {
            exclude: [
              '@revolist/charts',
              '@revolist/revogrid-pro',
              '@revolist/gantt',
              '@revolist/kanban',
              '@revolist/pivot',
              '@revolist/scheduler',
            ],
          }
        : useLocalScheduler
          ? { exclude: ['@revolist/scheduler'] }
          : {}),
    },
    resolve: {
      // Nested demos must share the host grid and UI runtimes. UI bundles its
      // Preact runtime, so duplicate UI copies also split popup hooks from rendering.
      dedupe: [
        '@revolist/revogrid',
        '@revolist/vue3-datagrid',
        '@revolist/scheduler',
        '@revolist/ui',
        'preact',
        'react',
        'react-dom',
      ],
      extensions: [
        '.mjs',
        '.js',
        '.mts',
        '.ts',
        '.jsx',
        '.tsx',
        '.json',
        '.svg',
      ],
      alias: [
        {
          find: '@revogrid-demos',
          replacement: revogridDemosRoot,
        },
        {
          find: /^.*\/VPImage\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/VPImage.vue', import.meta.url),
          ),
        },
        {
          find: /^.*\/VPFooter\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/VPFooter.vue', import.meta.url),
          ),
        },
        {
          find: '@/',
          replacement: `${path.resolve(import.meta.dirname, '../')}/`,
        },
        ...localProPackageAliases,
        ...localSchedulerAliases,
        {
          find: 'dayjs/plugin/advancedFormat.js',
          replacement: 'dayjs/esm/plugin/advancedFormat',
        },
        {
          find: 'dayjs/plugin/customParseFormat.js',
          replacement: 'dayjs/esm/plugin/customParseFormat',
        },
        {
          find: 'dayjs/plugin/isoWeek.js',
          replacement: 'dayjs/esm/plugin/isoWeek',
        },
        {
          find: 'cytoscape/dist/cytoscape.umd.js',
          replacement: 'cytoscape/dist/cytoscape.esm.mjs',
        },
      ],
    },
  },
  srcExclude: process.env.VITE_PRO_INCLUDE
    ? [
        '_research/**',
        'examples/**',
        'tests/**',
        'output/**',
        '**/*_feature.md',
        'revogrid-demos/**',
        '**/_*.md',
        'README.md',
        'guide/parts/*.md',
        'guide/plugin/base.md',
        'guide/plugin/dispatcher.md',
        'guide/plugin/example.md',
        'guide/column/cell.template.md',
      ]
    : [
        '_research/**',
        'examples/**',
        'tests/**',
        'output/**',
        '**/*_feature.md',
        'revogrid-demos/**',
        'demo/**-pro/**',
        'pro-pages/**',
        '**/_*.md',
        'README.md',
        'guide/parts/*.md',
        'guide/plugin/base.md',
        'guide/plugin/dispatcher.md',
        'guide/plugin/example.md',
        'guide/column/cell.template.md',
      ],
  ignoreDeadLinks: true,
};

// https://vitepress.dev/reference/site-config
export default defineConfig(config);
