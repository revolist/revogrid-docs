import { featureTableGroups } from '../pro/featureTableData.ts';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, '.vitepress', 'dist');
const siteUrl = process.env.DOCS_SITE_URL || 'https://rv-grid.com';

const sidebarFiles = [
  '.vitepress/configs/sidebar/en.guide.ts',
  '.vitepress/configs/sidebar/en.demo.ts',
];

const curatedPages = [
  { text: 'RevoGrid home', link: '/' },
  { text: 'Build vs. buy a data grid', link: '/build-vs-buy/' },
  { text: 'React Data Grid', link: '/react-data-grid' },
  { text: 'Vue Data Grid', link: '/vue-data-grid' },
  { text: 'Angular Data Grid', link: '/angular-data-grid' },
  { text: 'Svelte Data Grid', link: '/svelte-data-grid' },
  { text: 'RevoGrid Pro', link: '/pro/' },
  { text: 'Pro Feature Table', link: '/pro/feature-table' },
  { text: 'Pro Videos', link: '/pro/videos' },
  { text: 'Pivot Table', link: '/pivot/' },
  { text: 'RevoGrid Kanban', link: '/kanban' },
  { text: 'RevoGrid Gantt', link: '/gantt' },
  { text: 'RevoGrid Scheduler', link: '/jsscheduler' },
];

// Practical tutorials stay separate from the normalized API documentation export.
const tutorialPages = [
  [
    'Server-side JavaScript Pivot with SQL, filtering and pagination',
    'server-side-javascript-pivot-sql',
  ],
  [
    'React resource booking and simultaneous booking validation',
    'react-resource-booking-calendar',
  ],
  [
    'AI Assistant reports and approved edits',
    'revogrid-ai-assistant-approved-edits',
  ],
  [
    'Microsoft Project XML and MPP import into React Gantt',
    'react-gantt-microsoft-project-import',
  ],
  ['How Gantt scheduling works', 'how-scheduling-works'],
  ['JavaScript Gantt dependency types and lag', 'javascript-gantt-chart-dependencies'],
  ['JavaScript Gantt resource leveling', 'javascript-gantt-resource-leveling'],
  [
    'Pivot weighted averages, percentages and running totals',
    'javascript-pivot-calculations',
  ],
  ['React employee shifts and coverage gaps', 'react-employee-shift-planner'],
  [
    'Scheduler range loading, optimistic updates and recovery',
    'javascript-scheduler-api-optimistic-updates',
  ],
  [
    'Gantt working calendars, holidays and split shifts',
    'javascript-gantt-working-calendars',
  ],
  ['Headless Pivot aggregation and export in Node.js', 'headless-pivot-nodejs'],
];

const comparisonArticles = [
  'best-js-datagrid-in-2026',
  'top-5-react-datagrid-libraries-2026',
  'top-5-angular-data-grid-libraries-2026',
  'top-5-vue-data-grid-libraries-2026',
  'best-data-grids-for-python-dash-in-2026',
  'tanstack-table-vs-ag-grid-vs-revogrid',
  'best-react-chart-library',
  'best-js-pivot-in-2026',
  'best-js-gantt-in-2026',
  'react-gantt-chart-component-build-vs-buy',
  'best-js-scheduler-in-2026',
  'revogrid-vs-bryntum-scheduler-2026',
  'best-javascript-kanban-board-libraries-2026',
];

const excludedSourcePatterns = [
  /^blog\//,
  /^compare\//,
  /^guide\/types\//,
  /^pro\/policies\//,
  /^pricing-page\//,
  /^public\//,
  /^\.vitepress\//,
  /^node_modules\//,
  /(^|\/)_/,
];

const titleFallbacks = new Map([
  ['/', 'RevoGrid Documentation'],
  ['/guide', 'JavaScript Data Grid Quick Start'],
  ['/guide/mcp', 'RevoGrid MCP for AI Agents'],
  ['/demo', 'RevoGrid Demos'],
  ['/pro', 'RevoGrid Pro'],
  ['/pivot', 'RevoGrid Pivot'],
  ['/kanban', 'RevoGrid Kanban JavaScript Kanban Board'],
]);

function normalizeRoute(link) {
  if (!link || link.startsWith('http') || link.startsWith('#')) {
    return '';
  }

  const withoutHash = link.split('#')[0].split('?')[0];
  const withSlash = withoutHash.startsWith('/')
    ? withoutHash
    : `/${withoutHash}`;
  const withoutIndex = withSlash.replace(/\/index$/, '/');

  if (withoutIndex === '/') {
    return '/';
  }

  return withoutIndex.replace(/\/$/, '');
}

function routeToSource(route) {
  if (route === '/') {
    return 'index.md';
  }

  const normalized = route.replace(/^\//, '');
  const direct = `${normalized}.md`;
  const index = `${normalized}/index.md`;

  if (existsSync(path.join(rootDir, direct))) {
    return direct;
  }

  if (existsSync(path.join(rootDir, index))) {
    return index;
  }

  return '';
}

function routeToUrl(route) {
  if (route === '/' || route === '/build-vs-buy') {
    return `${siteUrl}${route.replace(/\/$/, '')}/`;
  }

  return `${siteUrl}${route}`;
}

function shouldIncludeSource(source) {
  return (
    Boolean(source) &&
    !excludedSourcePatterns.some((pattern) => pattern.test(source))
  );
}

function cleanSidebarText(text) {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSidebarLinks(file) {
  const filePath = path.join(rootDir, file);

  if (!existsSync(filePath)) {
    return [];
  }

  const content = stripLineComments(readFileSync(filePath, 'utf8'));
  const items = [];
  const objectPattern = /\{[\s\S]*?\}/g;
  let match;

  while ((match = objectPattern.exec(content))) {
    const object = match[0];
    const linkMatch = object.match(/\blink:\s*(['"`])([^'"`]+)\1/);

    if (!linkMatch) {
      continue;
    }

    const textMatch = object.match(/\btext:\s*(['"`])([\s\S]*?)\1/);
    items.push({
      text: cleanSidebarText(textMatch?.[2] || linkMatch[2]),
      link: linkMatch[2],
    });
  }

  return items;
}

function stripLineComments(content) {
  return content
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');
}

function collectPages() {
  const collected = [];
  const seenRoutes = new Set();

  for (const item of [
    ...curatedPages,
    ...sidebarFiles.flatMap((file) => extractSidebarLinks(file)),
  ]) {
    const route = normalizeRoute(item.link);
    const source = routeToSource(route);

    if (!route || seenRoutes.has(route) || !shouldIncludeSource(source)) {
      continue;
    }

    collected.push({
      route,
      source,
      sidebarText: item.text,
    });
    seenRoutes.add(route);
  }

  return collected;
}

function parseFrontmatter(raw) {
  if (!raw.startsWith('---\n')) {
    return { attrs: {}, body: raw };
  }

  const end = raw.indexOf('\n---', 4);

  if (end === -1) {
    return { attrs: {}, body: raw };
  }

  const frontmatter = raw.slice(4, end);
  const body = raw.slice(end + 4).replace(/^\n/, '');
  const attrs = {};
  const lines = frontmatter.split('\n');

  for (let i = 0; i < lines.length; i += 1) {
    const titleMatch = lines[i].match(/^title:\s*(.*)$/);
    const descriptionMatch = lines[i].match(/^description:\s*(.*)$/);

    if (titleMatch) {
      attrs.title = unquoteYaml(titleMatch[1]);
      continue;
    }

    if (descriptionMatch) {
      attrs.description = unquoteYaml(descriptionMatch[1]);
    }
  }

  if (!attrs.description) {
    const descriptionIndex = lines.findIndex(
      (line) => line.trim() === '- name: description',
    );
    const contentLine =
      descriptionIndex >= 0
        ? lines
            .slice(descriptionIndex + 1)
            .find((line) => line.trim().startsWith('content:'))
        : undefined;

    if (contentLine) {
      attrs.description = unquoteYaml(
        contentLine.replace(/^\s*content:\s*/, ''),
      );
    }
  }

  return { attrs, body };
}

function unquoteYaml(value) {
  return value.trim().replace(/^['"]|['"]$/g, '');
}

function expandIncludes(content, source, stack = []) {
  return content.replace(
    /<!--\s*@include:\s*([^>]+?)\s*-->/g,
    (_match, includePath) => {
      const cleanIncludePath = includePath.trim();
      const resolved = path.normalize(
        path.join(path.dirname(path.join(rootDir, source)), cleanIncludePath),
      );
      const relative = path.relative(rootDir, resolved);

      if (!relative || relative.startsWith('..') || !existsSync(resolved)) {
        return '';
      }

      if (stack.includes(relative)) {
        return '';
      }

      const raw = readFileSync(resolved, 'utf8');
      const { body } = relative.endsWith('.md')
        ? parseFrontmatter(raw)
        : { body: raw };

      return expandIncludes(body, relative, [...stack, relative]);
    },
  );
}

function splitFencedMarkdown(content) {
  const parts = [];
  const fencePattern = /^```[\s\S]*?^```[ \t]*$/gm;
  let lastIndex = 0;
  let match;

  while ((match = fencePattern.exec(content))) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        value: content.slice(lastIndex, match.index),
      });
    }

    parts.push({ type: 'code', value: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', value: content.slice(lastIndex) });
  }

  return parts;
}

function relativeLinkToUrl(source, target) {
  if (!target.startsWith('./') && !target.startsWith('../')) {
    return target;
  }

  const [targetPath, anchor = ''] = target.split('#');
  const sourceDir = path.posix.dirname(source);
  let route = path.posix.normalize(path.posix.join('/', sourceDir, targetPath));

  route = route.replace(/\.md$/, '').replace(/\/index$/, '/');

  if (route !== '/') {
    route = route.replace(/\/$/, '');
  }

  return `${siteUrl}${route}${anchor ? `#${anchor}` : ''}`;
}

function normalizeMarkdownLinks(content, source) {
  return content
    .replace(
      /(!?\[[^\]]*?\]\()\/([^)\s]+)(\))/g,
      (_match, prefix, route, suffix) => {
        return `${prefix}${siteUrl}/${route}${suffix}`;
      },
    )
    .replace(
      /(!?\[[^\]]*?\]\()((?:\.\.?\/)[^)\s]+)(\))/g,
      (_match, prefix, target, suffix) => {
        return `${prefix}${relativeLinkToUrl(source, target)}${suffix}`;
      },
    )
    .replace(/\bhref="\/([^"]+)"/g, `href="${siteUrl}/$1"`)
    .replace(
      /\bhref="((?:\.\.?\/)[^"]+)"/g,
      (_match, target) => `href="${relativeLinkToUrl(source, target)}"`,
    );
}

function stripVueBlocks(content) {
  return content
    .replace(/<Badge\b[^>]*>([\s\S]*?)<\/Badge>/gi, '$1')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<ClientOnly\b[\s\S]*?<\/ClientOnly>/gi, '');
}

function stripComponentBlocks(content) {
  const componentStart =
    /^\s*<([A-Z][A-Za-z0-9]*|DemoWidgetFrame|QuickStartCdnExample|ClientOnly|template)\b/;
  const lines = content.split('\n');
  const kept = [];
  let skipping = false;

  for (const line of lines) {
    if (skipping) {
      if (line.includes('/>') || line.match(/^\s*<\/[A-Za-z0-9]+>/)) {
        skipping = false;
      }
      continue;
    }

    if (componentStart.test(line)) {
      if (!line.includes('/>') && !line.match(/>\s*$/)) {
        skipping = true;
      }
      continue;
    }

    kept.push(line);
  }

  return kept.join('\n');
}

function normalizePageContent(content, source) {
  return splitFencedMarkdown(content)
    .map((part) => {
      if (part.type === 'code') {
        return part.value;
      }

      return normalizeMarkdownLinks(
        stripComponentBlocks(stripVueBlocks(part.value)),
        source,
      );
    })
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function featureTableMarkdown() {
  const lines = [];
  for (const group of featureTableGroups) {
    lines.push('## ' + group.name, '');
    for (const feature of group.features) {
      const access = feature.accessNote || feature.supported.join(', ');
      const status =
        feature.status && feature.status !== 'stable' ? ` (${feature.status})` : '';
      const name = feature.parent
        ? feature.parent + ' — ' + feature.name
        : feature.name;
      lines.push(`- ${name}${status} — ${access}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function readPage(page) {
  const sourcePath = path.join(rootDir, page.source);
  const raw = readFileSync(sourcePath, 'utf8');
  const { attrs, body } = parseFrontmatter(raw);
  const expanded = expandIncludes(body, page.source, [page.source]);
  const markdown =
    page.route === '/pro/feature-table'
      ? expanded.replace(/<Table\b[^>]*\/>/, featureTableMarkdown)
      : expanded;
  const content = removeDuplicateTitleHeading(
    normalizePageContent(markdown, page.source),
    attrs.title,
  );
  const title =
    attrs.title ||
    firstHeading(content) ||
    titleFallbacks.get(page.route) ||
    page.sidebarText;

  return {
    ...page,
    title,
    description: attrs.description || '',
    content,
    url: routeToUrl(page.route),
  };
}

function removeDuplicateTitleHeading(content, title) {
  if (!title) {
    return content;
  }

  const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return content
    .replace(new RegExp(`^#\\s+${escapedTitle}\\s*\\n+`), '')
    .trim();
}

function firstHeading(content) {
  return content.match(/^#\s+(.+)$/m)?.[1]?.trim();
}

const planGuidance = [
  '## Packages and licensing',
  '',
  '- The core data grid is MIT-licensed. Check the [feature table](https://rv-grid.com/pro/feature-table) before choosing a paid grid plan.',
  '- Pro Lite includes workbook editing, formulas, advanced filters, remote data, batch editing, audit history, in-cell charts and the in-grid AI assistant. Standalone Charts requires licensed package access.',
  '- Pivot, Gantt, Scheduler and Kanban require Pro Advanced or Enterprise. Check [current plans and per-developer pricing](https://rv-grid.com/pricing).',
  '- For a [public trial](https://rv-grid.com/trial), run `npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project` in the project root, then `npm install @revolist/revogrid @revolist/rv-pro-trial`. No login or key is needed. Evaluation only.',
  '- Import FormulaPlugin or PaginationPlugin from `@revolist/rv-pro-trial`. Load `@revolist/rv-pro-trial/styles.css`. The Core loader is `@revolist/revogrid/loader`.',
  '- For standalone products also install the selected trial, import its plugin from that package and load its `/styles.css` export:',
  '  - PivotPlugin — `@revolist/pivot-trial`',
  '  - GanttPlugin — `@revolist/gantt-trial`',
  '  - EventSchedulerPlugin — `@revolist/scheduler-trial`',
  '  - KanbanPlugin — `@revolist/kanban-trial`',
  '- The [starter](https://github.com/revolist/revogrid-pro-trial) uses npm aliases. Its paid import names require those aliases during evaluation. For direct trial installs use the names above.',
  '- Before production, configure [licensed access](https://pro.rv-grid.com/guides/installation-npm/), replace trial dependencies and update direct imports including CSS. Pro becomes `@revolist/revogrid-pro`. Strip `-trial` from standalone product names. Check the lockfile and rebuild.',
  '- For module installation and APIs, use the [Pro documentation index](https://pro.rv-grid.com/llms.txt).',
  '',
];

function pageGroup(page) {
  if (
    page.route === '/' ||
    page.route === '/build-vs-buy' ||
    page.route.includes('-data-grid')
  ) {
    return 'Overview and Framework Landing Pages';
  }

  if (page.route.startsWith('/guide/ai-agents') || page.route === '/guide/mcp') {
    return 'AI Agents';
  }

  if (page.route.startsWith('/demo')) {
    return 'Live Demos';
  }

  if (page.route === '/kanban' || page.route.startsWith('/pro')) {
    return 'RevoGrid Pro';
  }

  if (page.route.startsWith('/pivot')) {
    return 'Pivot';
  }

  if (/gantt|scheduler/.test(page.route)) {
    return 'Scheduling';
  }

  if (page.route.startsWith('/guide/demos')) {
    return 'Framework Examples';
  }

  if (
    /\/guide\/(react|vue2|vue3|angular|svelte|stencil|tanstack|ts)/.test(
      page.route,
    )
  ) {
    return 'Framework Guides';
  }

  return 'Core Guides';
}

function buildLlmsIndex(pages) {
  const essentials = [
    pages.find((page) => page.route === '/guide'),
    pages.find((page) => page.route === '/guide/ai-agents'),
    pages.find((page) => page.route === '/guide/mcp'),
    pages.find((page) => page.route === '/guide/installation'),
    pages.find((page) => page.route === '/guide/api/revoGrid'),
    pages.find((page) => page.route === '/demo'),
  ].filter(Boolean);

  const grouped = new Map();

  for (const page of pages) {
    const group = pageGroup(page);

    if (!grouped.has(group)) {
      grouped.set(group, []);
    }

    grouped.get(group).push(page);
  }

  const lines = [
    '# RevoGrid Documentation',
    '',
    '> RevoGrid is a high-performance JavaScript data grid for Vue, React, Angular, Svelte, and plain JavaScript apps.',
    '',
    'Use this file as a compact map for AI agents. For full normalized Markdown context, fetch /llms-full.txt.',
    '',
    '## Agent and MCP Context',
    '',
    '- MCP server: https://mcp.rv-grid.com',
    '- Agent skills: https://github.com/revolist/skills (npx skills add revolist/skills)',
    '- MCP setup guide: https://rv-grid.com/guide/mcp',
    '- Full docs export: https://rv-grid.com/llms-full.txt',
    '',
    ...planGuidance,
    '## Start Here',
    '',
    ...essentials.map(
      (page) =>
        `- [${page.title}](${page.url})${page.description ? ` - ${page.description}` : ''}`,
    ),
    '',
  ];

  for (const [group, groupPages] of grouped) {
    lines.push(`## ${group}`, '');

    for (const page of groupPages) {
      lines.push(`- [${page.title}](${page.url})`);
    }

    lines.push('');
  }

  lines.push('## Gantt implementation and industry guides', '');
  for (const file of readdirSync(path.join(rootDir, 'gantt')).sort()) {
    if (!file.endsWith('.md') || file.startsWith('_')) continue;
    const raw = readFileSync(path.join(rootDir, 'gantt', file), 'utf8');
    const { attrs } = parseFrontmatter(raw);
    lines.push(`- [${attrs.title}](${siteUrl}/gantt/${file.slice(0, -3)})`);
  }
  lines.push('');

  lines.push('## Practical Product Tutorials', '');
  for (const [title, slug] of tutorialPages) {
    if (!existsSync(path.join(rootDir, 'blog', `${slug}.md`))) {
      throw new Error(`Missing tutorial source: ${slug}`);
    }
    lines.push(`- [${title}](${siteUrl}/blog/${slug})`);
  }
  lines.push('');

  lines.push('## Library comparisons', '');
  for (const slug of comparisonArticles) {
    const route = `/blog/${slug}`;
    const source = routeToSource(route);
    if (!source) throw new Error(`Missing comparison article: ${route}`);
    const { attrs } = parseFrontmatter(
      readFileSync(path.join(rootDir, source), 'utf8'),
    );
    if (!attrs.title) throw new Error(`Missing comparison title: ${source}`);
    lines.push(`- [${attrs.title}](${routeToUrl(route)})`);
  }
  lines.push('');

  return `${lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n`;
}

function buildLlmsFull(pages) {
  const lines = [
    '# RevoGrid Documentation Full Export',
    '',
    `Generated from source Markdown for ${siteUrl}.`,
    'Generated type API pages, blog posts, comparison pages, legal policies, and hidden partials are intentionally excluded.',
    '',
    ...planGuidance,
  ];

  for (const page of pages) {
    lines.push('---', '', `# ${page.title}`, '', `Source: ${page.url}`);

    if (page.description) {
      lines.push('', `Description: ${page.description}`);
    }

    if (page.content) {
      lines.push('', page.content, '');
    } else {
      lines.push(
        '',
        'This page is rendered from VitePress frontmatter and Vue components; no standalone Markdown body is available in the normalized export.',
        '',
      );
    }
  }

  return `${lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n`;
}

function main() {
  mkdirSync(outDir, { recursive: true });

  const pages = collectPages()
    .map(readPage)
    .filter((page) => page.content || page.description);
  const duplicateRoutes = pages
    .map((page) => page.route)
    .filter((route, index, routes) => routes.indexOf(route) !== index);

  if (duplicateRoutes.length) {
    throw new Error(
      `Duplicate llms routes: ${[...new Set(duplicateRoutes)].join(', ')}`,
    );
  }

  writeFileSync(path.join(outDir, 'llms.txt'), buildLlmsIndex(pages), 'utf8');
  writeFileSync(
    path.join(outDir, 'llms-full.txt'),
    buildLlmsFull(pages),
    'utf8',
  );

  console.log(
    `Generated llms.txt and llms-full.txt with ${pages.length} pages`,
  );
}

main();
