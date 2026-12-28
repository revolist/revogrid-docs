import {
  existsSync,
  mkdirSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownRenderer } from 'vitepress';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir =
  process.env.DOCS_LLMS_OUT_DIR || path.join(rootDir, '.vitepress', 'dist');
const siteUrl = (process.env.DOCS_SITE_URL || 'https://rv-grid.com').replace(
  /\/+$/,
  '',
);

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
  [
    'JavaScript Gantt dependency types and lag',
    'javascript-gantt-chart-dependencies',
  ],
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
  if (!link || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(link)) {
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

// The route is a public documentation identifier, not a filesystem path.
// Resolve only plain relative segments. Check source ancestry before reading
// so neither page discovery nor index metadata may follow a linked file.
function validRelativePath(relative) {
  return (
    Boolean(relative) &&
    !/[\\:%\u0000-\u001f]/.test(relative) &&
    relative.split('/').every((part) => part && !part.startsWith('.'))
  );
}

function sourceFile(relative) {
  if (!validRelativePath(relative) && !sidebarFiles.includes(relative))
    return '';
  let candidate = rootDir;
  let stat;
  for (const part of relative.split('/')) {
    if (stat && !stat.isDirectory()) return '';
    candidate = path.join(candidate, part);
    stat = lstatSync(candidate, { throwIfNoEntry: false });
    if (!stat) return '';
    if (stat.isSymbolicLink()) {
      throw new Error('Linked documentation sources are not supported');
    }
  }
  return stat?.isFile() ? candidate : '';
}

function routeToSource(route) {
  if (route === '/') return sourceFile('index.md') ? 'index.md' : '';
  const normalized = route.replace(/^\//, '');
  if (!validRelativePath(normalized)) return '';
  return [`${normalized}.md`, `${normalized}/index.md`].find(sourceFile) || '';
}

function sourceToUrl(source) {
  const cleanPath = source.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
  return `${siteUrl}/${cleanPath}`;
}

function routeToUrl(route) {
  const source = routeToSource(route);
  return source ? sourceToUrl(source) : `${siteUrl}${route}`;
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
  const filePath = sourceFile(file);

  if (!filePath) {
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
    if (route && route !== '/' && !validRelativePath(route.slice(1))) {
      throw new Error('Invalid public documentation route');
    }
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

// Use the pinned VitePress renderer, not a second implementation of its
// include/region/snippet grammar. Capture the resolved snippet fence before
// rendering and retain the expanded source (without HTML or highlighting).
const renderer = await createMarkdownRenderer(rootDir, {
  highlight: () => '',
  preWrapper: false,
  // Match the case-preserving heading IDs used by .vitepress/config.mts.
  anchor: {
    slugify: (value) =>
      value
        .normalize('NFKD')
        .replace(/[\u0300-\u036F]/g, '')
        .replace(/[\u0000-\u001f]/g, '')
        .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
        .replace(/^(\d)/, '_$1'),
  },
  preConfig(md) {
    const renderFence = md.renderer.rules.fence;
    md.renderer.rules.fence = (tokens, index, options, env, self) => {
      const token = tokens[index];
      if (token.meta?.src) {
        env.snippets.set(token.map[0], {
          language: token.info.split(/\s/)[0],
          content: token.content,
        });
      }
      return renderFence(tokens, index, options, env, self);
    };
  },
});

// Only public documentation fragments and example sources may enter the
// retrieval corpus. VitePress records each dependency before opening it, so
// enforce this boundary on its own resolved paths (including nested includes).
const publicReferenceRoots = new Set(['guide', 'demo', 'json', 'pro']);
function publicReferences(source) {
  const includes = [];
  includes.push = (...paths) => {
    for (const reference of paths) {
      const relative = path.relative(rootDir, reference);
      const segments = relative.split(path.sep);
      const allowed =
        publicReferenceRoots.has(segments[0]) &&
        segments.every(
          (part) => !part.startsWith('.') && part !== 'node_modules',
        ) &&
        !/^pro[\\/]policies[\\/]/.test(relative) &&
        /\.(?:md|ts|tsx|js|jsx|vue|svelte|json|html|css|scss|sql)$/i.test(
          relative,
        );
      if (!allowed) {
        throw new Error(`Disallowed LLM documentation reference in ${source}`);
      }
      // Reject symlinks, including symlinked ancestors, before content is read.
      // Let the renderer report missing files using its normal diagnostics.
      if (
        existsSync(reference) &&
        realpathSync(reference) !== path.join(realpathSync(rootDir), relative)
      ) {
        throw new Error(`Disallowed LLM documentation reference in ${source}`);
      }
    }
    return Array.prototype.push.apply(includes, paths);
  };
  return includes;
}

async function expandMarkdown(content, source) {
  const env = {
    path: path.join(rootDir, source),
    relativePath: source,
    cleanUrls: true,
    snippets: new Map(),
    includes: publicReferences(source),
  };
  // Tabs are presentation-only. Turn headings into standalone Markdown blocks
  // so a snippet directly after a tab label is parsed as a snippet.
  const markdown = splitFencedMarkdown(content)
    .map((part) =>
      part.type === 'code'
        ? part.value
        : part.value.replace(/^== (.+)$/gm, '### $1\n'),
    )
    .join('\n');
  await renderer.renderAsync(markdown, env);
  return env.src
    .split('\n')
    .map((line, index) => {
      const snippet = env.snippets.get(index);
      if (!snippet) return line;
      if (!/^\s*<<</.test(line)) {
        throw new Error(`Unexpected snippet mapping in ${source}:${index + 1}`);
      }
      const fence = '`'.repeat(
        Math.max(
          3,
          ...[...snippet.content.matchAll(/`+/g)].map(
            (match) => match[0].length + 1,
          ),
        ),
      );
      const indent = line.match(/^\s*/)[0];
      return `${indent}${fence}${snippet.language}\n${snippet.content
        .replace(/\n$/, '')
        .split('\n')
        .map((value) => indent + value)
        .join('\n')}\n${indent}${fence}`;
    })
    .join('\n');
}

function splitFencedMarkdown(content) {
  const parts = [];
  let current = [];
  let fence = '';
  for (const line of content.split('\n')) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker && !fence) {
      if (current.length)
        parts.push({ type: 'text', value: current.join('\n') });
      current = [line];
      fence = marker[1];
    } else if (
      marker &&
      marker[1][0] === fence[0] &&
      marker[1].length >= fence.length &&
      !marker[2].trim()
    ) {
      current.push(line);
      parts.push({ type: 'code', value: current.join('\n') });
      current = [];
      fence = '';
    } else {
      current.push(line);
    }
  }
  if (current.length)
    parts.push({ type: fence ? 'code' : 'text', value: current.join('\n') });
  return parts;
}

function linkToUrl(sourceDir, target, pageUrl) {
  if (!target || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) return target;
  if (target.startsWith('#') || target.startsWith('?'))
    return `${pageUrl}${target}`;
  const [, targetPath, suffix] = target.match(/^([^?#]*)([?#].*)?$/) || [];
  if (targetPath === undefined) return target;
  const route = path.posix.normalize(
    targetPath.startsWith('/')
      ? targetPath
      : path.posix.join('/', sourceDir, targetPath),
  );
  const source = routeToSource(normalizeRoute(route));
  if (source) return `${sourceToUrl(source)}${suffix || ''}`;
  const cleanRoute = route.replace(/\/index\.md$/, '/').replace(/\.md$/, '');
  return `${siteUrl}${cleanRoute}${suffix || ''}`;
}

function normalizeMarkdownLinks(content, sourceDir, pageUrl) {
  return content
    .replace(
      /(!?\[[^\]]*?\]\()([^\s)]+)(\))/g,
      (_match, prefix, target, suffix) =>
        `${prefix}${linkToUrl(sourceDir, target, pageUrl)}${suffix}`,
    )
    .replace(
      /\b(href|src)=(['"])([^'"\s]+)\2/g,
      (_match, attr, quote, target) =>
        `${attr}=${quote}${linkToUrl(sourceDir, target, pageUrl)}${quote}`,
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
  const sourceDirs = [path.posix.dirname(source)];
  const pageUrl = sourceToUrl(source);
  return splitFencedMarkdown(content)
    .map((part) => {
      if (part.type === 'code') return part.value;
      // VitePress emits these markers for nested Markdown includes. Resolve
      // relative links from the included file, not from its host page.
      return part.value
        .split(/^\s*<!-- @include-(?:start: (.*)|end) -->\s*$/m)
        .map((chunk, index) => {
          // split captures undefined for the end marker; the alternating slots
          // hold marker values rather than authored text.
          if (index % 2) {
            if (chunk)
              sourceDirs.push(
                path.relative(rootDir, chunk).split(path.sep).join('/'),
              );
            else if (sourceDirs.length > 1) sourceDirs.pop();
            return '';
          }
          return normalizeMarkdownLinks(
            stripComponentBlocks(stripVueBlocks(chunk))
              .replace(
                /^[ \t]*:{3,}[ \t]*(\w*)[ \t]*(.*)$/gm,
                (_match, kind, title) => {
                  if (
                    !/^(details|info|tip|warning|danger|note|important|caution)$/.test(
                      kind,
                    )
                  )
                    return '';
                  const label = title.replace(/<[^>]*>/g, '').trim();
                  return `**${label || kind}**`;
                },
              )
              .replace(/\n{3,}/g, '\n\n'),
            sourceDirs.at(-1),
            pageUrl,
          );
        })
        .join('\n');
    })
    .join('\n')
    .trim();
}

async function featureTableMarkdown() {
  const { featureTableGroups } = await import('../pro/featureTableData.ts');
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

async function readPage(page) {
  const sourcePath = sourceFile(page.source);
  if (!sourcePath) throw new Error('Missing documentation source');
  const raw = readFileSync(sourcePath, 'utf8');
  const { attrs, body } = parseFrontmatter(raw);
  const expanded = await expandMarkdown(body, page.source);
  const markdown =
    page.route === '/pro/feature-table'
      ? expanded.replace(/<Table\b[^>]*\/>/, await featureTableMarkdown())
      : expanded;
  const content = removeDuplicateTitleHeading(
    normalizePageContent(markdown, page.source),
    attrs.title,
  );
  if (
    splitFencedMarkdown(content).some(
      (part) => part.type === 'text' && /^\s*<<<\s/m.test(part.value),
    )
  ) {
    throw new Error(`Unexpanded code snippet in ${page.source}`);
  }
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
    markdownUrl: `${siteUrl}/llms/${page.source}`,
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

  if (
    page.route.startsWith('/guide/ai-agents') ||
    page.route === '/guide/mcp'
  ) {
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
    'Use this file as a compact map for AI agents. Linked Markdown pages include the corresponding website Source URL. For full normalized Markdown context, fetch /llms-full.txt. Check the installed package version before applying an example.',
    '',
    '## Agent and MCP Context',
    '',
    '- MCP server: https://mcp.rv-grid.com',
    '- Agent skills: https://github.com/revolist/skills (npx skills add revolist/skills)',
    '- Product skill selection: https://rv-grid.com/guide/ai-agents/#Choose-a-product-skill',
    '- MCP setup guide: https://rv-grid.com/guide/mcp',
    '- Full docs export: https://rv-grid.com/llms-full.txt',
    '',
    ...planGuidance,
    '## Start Here',
    '',
    ...essentials.map(
      (page) =>
        `- [${page.title}](${page.content ? page.markdownUrl : page.url})${page.description ? ` - ${page.description}` : ''}`,
    ),
    '',
  ];

  for (const [group, groupPages] of grouped) {
    lines.push(`## ${group}`, '');

    for (const page of groupPages) {
      lines.push(
        `- [${page.title}](${page.content ? page.markdownUrl : page.url})`,
      );
    }

    lines.push('');
  }

  lines.push('## Gantt implementation and industry guides', '');
  const guides = path.join(rootDir, 'gantt');
  if (!lstatSync(guides).isDirectory())
    throw new Error('Invalid Gantt guide directory');
  for (const file of readdirSync(guides).sort()) {
    if (!file.endsWith('.md') || file.startsWith('_')) continue;
    const source = sourceFile(`gantt/${file}`);
    if (!source) throw new Error('Missing Gantt documentation source');
    const raw = readFileSync(source, 'utf8');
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
    lines.push('---', '', buildPageMarkdown(page));
  }

  return `${lines.join('\n').trim()}\n`;
}

function buildPageMarkdown(page) {
  return (
    [
      `# ${page.title}`,
      '',
      `Source: ${page.url}`,
      '',
      page.description ? `Description: ${page.description}\n` : '',
      page.content ||
        'This page is rendered from VitePress frontmatter and Vue components; no standalone Markdown body is available in the normalized export.',
    ]
      .join('\n')
      .trim() + '\n'
  );
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  const pages = [];
  for (const item of collectPages()) {
    const page = await readPage(item);
    if (page.content || page.description) pages.push(page);
  }
  const duplicateRoutes = pages
    .map((page) => page.route)
    .filter((route, index, routes) => routes.indexOf(route) !== index);

  if (duplicateRoutes.length) {
    throw new Error(
      `Duplicate llms routes: ${[...new Set(duplicateRoutes)].join(', ')}`,
    );
  }

  // The split corpus is entirely generated; a direct rerun must not retain
  // Markdown files for removed or renamed pages.
  const splitRoot = path.join(outDir, 'llms');
  const index = buildLlmsIndex(pages);
  const full = buildLlmsFull(pages);
  for (const [file, kind] of [
    ['llms', 'directory'],
    ['llms.txt', 'file'],
    ['llms-full.txt', 'file'],
  ]) {
    const stat = lstatSync(path.join(outDir, file), { throwIfNoEntry: false });
    if (stat && (kind === 'directory' ? !stat.isDirectory() : !stat.isFile())) {
      throw new Error('Invalid generated documentation destination');
    }
  }
  for (const page of pages) {
    if (!validRelativePath(page.source))
      throw new Error('Invalid generated documentation path');
  }
  rmSync(splitRoot, { recursive: true, force: true });
  for (const page of pages) {
    if (!page.content) continue;
    const output = path.join(splitRoot, page.source);
    mkdirSync(path.dirname(output), { recursive: true });
    writeFileSync(output, buildPageMarkdown(page), 'utf8');
  }

  writeFileSync(path.join(outDir, 'llms.txt'), index, 'utf8');
  writeFileSync(path.join(outDir, 'llms-full.txt'), full, 'utf8');

  console.log(
    `Generated llms.txt and llms-full.txt with ${pages.length} pages`,
  );
}

await main();
