# Contextual links between RevoGrid documentation and articles

Implementation plan · 13 December 2026 · Implementation in the docs checkout

The checkout includes the guide pilot, framework comparison moves, React Pivot
cleanup, Gantt and Kanban tutorials, three code panel links, and consent-aware
article click tracking. Two article links now use the generated heading IDs.
The React inventory demo has a static fragment target around the interactive
example. Run `python3 scripts/audit-article-links.py .vitepress/dist` after the
build to generate the link inventory as JSON.

The code panel links are for people exploring the demos. The corresponding
articles also have pre-rendered links from Kanban, Charts, or the filtering
guide. The article click event records the source path, destination path and
placement when analytics consent is present. Post-release measurement starts
once the changes are live and the event is available in reporting.

## Decision and scope

Give developers a working next step when the guide has answered the immediate question. Keep installation, API contracts, limitations and minimal examples complete on the docs page. Use short, descriptive links to deeper tutorials. Keep comparisons where readers evaluate products. Preserve the current URLs, navigation, canonical tags and article metadata.

Start with five guide links. Review the first batch before changing shared layouts. No sitewide article feed, automatic keyword linking, new dependency or links from every API page. The article count is an inventory, never a coverage quota.

## 0. Establish the baseline

1. Build the current revision in the docs checkout. Record revision, build mode and date. Use a clean build output for each comparison. Check for incidental changes from the build's policy-date script and keep them out of the linking change.
2. Follow blog/posts.data.ts for article eligibility. The source has 57 dated top-level articles after excluding index and planning files. Compare with built blog pages and flag differences. The earlier Markdown scan found links from 11 guide files to eight articles. It misses shared layouts, frontmatter and embedded components.
3. Use scripts/audit-article-links.py with Python's standard HTML parser. Scan generated HTML in .vitepress/dist or pass a different build directory. Extract real anchors in page content, including custom landing layouts. Classify header, footer, sidebar, related article cards and body links separately. Exclude the blog index from inbound article coverage. Resolve relative paths against the page URL and normalize same-site absolute links, index paths and fragments for counting. Retain the original href for validation.
4. Save a local report with source route, placement, anchor text, target route, occurrences and reverse links. For each article list distinct non-blog referring pages. Flag repeated targets, broken fragments, redirecting links and tutorials with no contextual inbound link. Manually check the flags before proposing changes. Do not equate missing contextual links with an orphaned page.
5. Spot-check the report against CSV export, React Pivot, the Pivot layout, Charts, Gantt, Scheduler and one full-screen demo. Confirm Markdown, Vue and frontmatter links all appear. Identify routes omitted by this build mode.
6. Where analytics access exists, record the prior 28 days of source views, article organic clicks, impressions and onwards navigation. If click tracking is missing, mark that metric unavailable. Record the deployment date for later comparison.

Deliverable — a reviewed before/after link inventory and a shortlist of gaps. This audit can ship with the first guide changes.

## 1. Pilot in five guides

Use ordinary Markdown links. Insert one sentence after the relevant explanation or runnable example, outside code tabs and callouts. Check the existing paragraph before inserting. If a link already appears in the right place, improve its text only when needed. The following copy is ready for editorial review. Paths are relative to the docs root.

| Source and placement | Proposed sentence |
| --- | --- |
| guide/server-side-data.md · after the page and limit example under Pagination and infinite scrolling | For a complete backend example, [run server-side pagination, sorting and filtering with SQLite](/blog/javascript-data-grid-server-side-pagination-sorting-filtering) using the RevoGrid Pro loader. |
| guide/clipboard.md · end of Range Paste Event, before Adding Rows on Paste | See how a [React inventory editor validates pasted cells and supports undo](/blog/react-spreadsheet-copy-paste-validation-undo-redo) using application-owned history. |
| guide/react/index.md · after SSR and client-only behavior | See how to [mount an editable grid in Next.js and save rows to SQLite](/blog/nextjs-editable-data-table) with conflict recovery. |
| guide/filters.md · after Pro filtering, before Related docs | [Compare Core and Pro filters for product catalogs and project trackers](/blog/advanced-data-grid-filtering-ecommerce-project-management) to choose between text, value, range and date filters. |
| guide/dash/dataframes.md · after the pandas DataFrames example | Follow the [Python Dash grid tutorial](/blog/high-performance-data-grid-for-dash) to connect a DataFrame to an editable grid and handle callbacks. |

Before shipping, verify package requirements, example behavior and terminology against each current article. The SQLite, React inventory and Next.js articles already reference their respective guides. Check the other two for a natural return link where the article discusses the documented feature. Avoid a reciprocal link when it would add no useful step.

Use guide/export.plugin.md as the style reference. Preserve its Web Worker example, the batch-save link in server-side data and the distinct workflows in guide/data-sync.md. Keep all existing setup instructions visible before optional reading.

## 2. Clean up navigation and repetition

- In guide/react/index.md, guide/angular/index.md and guide/vue3/index.md move each annual comparison from the opening link group to the existing Related guides section. Use a separate sentence for readers still choosing a library. Keep product, demo and pricing destinations intact. Check the corresponding framework demos independently. Keep their comparison links below the example if moving them improves the first screen.
- In pivot/react-pivot-table.md keep the descriptive tutorial link beside the full application explanation. Remove the repeated tutorial from the opening and closing action groups. Preserve live demo, trial and repository links. Check pivot/PivotPageLayout.vue separately for its SQL, calculations and Node.js links.
- Check the rendered result against tests/unit/seo/frameworkIntent.test.mjs. Preserve the framework paths and price links already covered. Do not relax those checks.
- Review year-specific comparisons when the comparison is updated or superseded. Do not move annual links into shared guide templates.

## 3. Extend by product only where the workflow matches

Treat these as candidates to confirm against rendered content. Skip any row already served well, or where the article promises a different workflow. Ship each product independently.

| Reader task and source | Candidate destination | Decision rule |
| --- | --- | --- |
| Understand schedule constraints in gantt/critical-path.md | /blog/javascript-gantt-chart-dependencies | Link beside the explanation of predecessor constraints. Keep the zero-slack example on the page. |
| Account for shifts in gantt/manufacturing-gantt.md | /blog/javascript-gantt-working-calendars | Link if the production example discusses nonworking time or shifts. |
| Resolve competing assignments in gantt/resource-scheduling.md | /blog/javascript-gantt-resource-leveling | Retain the existing inline example. |
| Evaluate Gantt or Scheduler on gantt.md and jsscheduler.md | Existing practical tutorial groups | Verify visible links on mobile and desktop. Preserve the existing groups without adding cards. |
| Build a Kanban board on kanban.md | /blog/react-kanban-board-tutorial and /blog/virtualized-kanban-board-50000-tasks | First check the existing landing layout and framework mix. Use the existing resource list if available. Label the React-specific article explicitly. |
| Explore Pivot or Charts | Existing pivot/PivotPageLayout.vue and charts/ChartsPage.vue resources | Check relevance and duplicates. Keep the existing Charts pair. Use blog/BlogRelated.vue with explicit articleUrls only on landing pages with space for two useful cards. |

Keep automatic related-post scoring limited to articles. The explicit URL mode silently filters unknown posts, so validate the resulting hrefs in the build. Do not add a second section when an equivalent resource list exists.

## 4. Pilot demo links separately

Start with demo/kanban-performance.md and /blog/virtualized-kanban-board-50000-tasks. Confirm that the article explains the same 50K-task scenario. Then evaluate demo/pivot-charts.md with /blog/interactive-pivot-charts-javascript and demo/filtering.md with /blog/advanced-data-grid-filtering-ecommerce-project-management.

1. Inspect .vitepress/theme/DemoPageLayout.vue, the embedded header and the source panel for an existing secondary information area. Prefer a single text link there. Avoid a new toolbar row, floating overlay or permanent strip around the grid.
2. If the area is shared, supply an optional typed article label and href through the existing demo metadata. Render nothing for unmapped demos. Keep the active framework's source, copy, fullscreen and close actions unchanged.
3. If an anchor only exists after a drawer opens, count it as a UX convenience. For search discovery use a visible pre-rendered link on the matching guide or landing page. Never add hidden links. If there is no suitable space, skip the demo change.
4. Compare desktop and mobile before/after screenshots. Verify unchanged usable grid height, horizontal bounds, touch scrolling, keyboard focus, source switching and embedded mode. Check one unmapped demo as a control.

## 5. Verification and release

- Add tests/unit/seo/articleLinksRendered.test.mjs following blogRendered.test.mjs and its DOCS_DIST_DIR override. Check the five expected source-to-article pairs in built content, meaningful visible text, valid local target and fragment, and a single contextual occurrence of the React Pivot tutorial. Keep global navigation out of duplicate counts.
- For framework pages verify the comparison follows the setup example and all intended destinations remain present. Check each curated card resolves. Report legacy findings separately and fail on new broken links or missing required pairs.
- Build with the repository's docs build script. From the docs root run the following for the proposed rendered checks.

```sh
pnpm build
node --test tests/unit/seo/blogRendered.test.mjs tests/unit/seo/frameworkIntent.test.mjs tests/unit/seo/articleLinksRendered.test.mjs
```

- Add a focused tests/e2e/docs/article-links.spec.ts for navigation and any shared UI changes. Run pnpm test:e2e:docs article-links.spec.ts. Check desktop and mobile widths, light and dark themes, keyboard activation, browser Back, no clipped text and no layout shift that obscures code. Inspect initial HTML independently of the hydrated browser.
- Compare the audit report with baseline. Verify existing canonical URLs, sitemap entries and generated llms.txt links still resolve. No sitemap resubmission or indexing claims are part of this change.
- Review in three batches. First ship the guide pilot and audit. Next ship navigation cleanup and selected product links. Ship demo UI only after visual review. Keep analytics changes separable. Revert individual links or the optional demo mapping if they interfere with reading or interaction.

## 6. Measure and maintain

Inspect .vitepress/theme/interestAnalytics.ts, interestTaxonomy.ts and siteAnalytics.ts before adding instrumentation. Reuse an existing event if it identifies the source and article. Otherwise add a narrowly scoped article_link_click through the existing consent-aware pipeline. Record normalized source path, destination path and placement only. Exclude query strings, user data and cell values. Test one activation per click or keyboard navigation, SPA route changes and denied consent. Avoid internal campaign parameters.

| Question | Measure | Review |
| --- | --- | --- |
| Do readers use the links? | Consented source visits with an article click divided by comparable source visits, by source and placement. If impressions are available, report visible-link clicks separately. | After two weeks, check tracking and obvious friction. |
| Are readers progressing? | Share of article visits from guides that continue to a relevant demo, guide or trial in the same session. Check source-page demo and trial engagement as a guardrail. | Compare like devices and traffic sources. |
| Is search visibility changing? | Search Console impressions, clicks and queries for both guides and target articles. Look at combined clicks for overlapping queries. | At six to eight weeks, compare equal 28-day windows and similar untouched pages. Account for holidays and releases. |

Use low traffic as a reason to collect more data. If a link attracts clicks but users immediately return and source task completion declines, review the promise and placement. Retain links that help a specific task even on low-volume pages. Ranking movement alone cannot establish cause.

For each new tutorial, identify the most useful source page and the next documentation or demo step. Check technical accuracy, license labels and current URLs during article updates. Review dead links and stale comparisons quarterly. No minimum number of links per page.
