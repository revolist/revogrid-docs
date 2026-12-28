---
layout: revogrid-home
title: JavaScript Data Grid for Complex Web Apps
navbar: true
sidebar: false
aside: false
footer: true
commercialFaqKeys:
  - build-vs-buy
  - deployment-fees
  - plan-difference
  - open-source-production
  - trial
  - application-limits

head:
  - - meta
    - name: description
      content: Build editable JavaScript data grids with row and column virtualization in React, Vue, Angular, Svelte or vanilla JS. MIT core, optional Pro plugins.
  - - meta
    - name: keywords
      content: RevoGrid, JavaScript Data Grid, React Data Grid, Vue Data Grid, Angular Data Grid, Svelte Data Grid, Dash Data Grid, Python Data Grid, Virtual Scrolling, Editable Grid, Data Table, JavaScript Pivot Table Component, Pivot Grid, Gantt Grid, Excel
hero:
  eyebrow: High-performance data grid
  title: JavaScript Data Grid for complex web apps
  emphasis: for complex web apps
  rotatingTerm: Data Grid
  rotatingProducts:
    - Data Grid
    - Pivot
    - Charts
    - Gantt
    - Scheduler
    - Kanban
  benchmarkClaim: Our 1M-row grid scrolled at 59 FPS (median).
  tagline: MIT-licensed JavaScript grid core with inline editing, virtual scrolling and custom cells.
  taglineNote: Add Pro features as needed.
  primaryAction:
    text: Try live demo
    link: /demo/
    # target: _self
  secondaryAction:
    text: Start free trial
    link: /trial
  showcase:
    description: An animated portfolio showing twelve projects in a data grid, a pivot table, budget charts, a Gantt timeline, a weekly scheduler, and a Kanban board, with an example AI conversation in each view.
    products:
      grid: Data Grid
      pivot: Pivot
      charts: Charts
      gantt: Gantt
      scheduler: Scheduler
      kanban: Kanban
    symbol: Icon
    dueDate: Due date
    project: Project
    projects: Projects
    owner: Owner
    status: Status
    progress: Progress
    budget: Budget
    projectCount: '{count} projects'
    selectedBudget: '{count} budget cells selected'
    summarizeSelection: Summarize selection
    average: Average
    sum: Sum
    workstream: Workstream
    Platform: Platform
    Experience: Experience
    Operations: Operations
    Security: Security
    Planned: Planned
    spent: Spent
    remaining: Remaining
    In progress: In progress
    Review: Review
    Complete: Complete
    avgProgress: Avg. progress
    grandTotal: Grand total
    budgetByProject: Budget by project
    chartCOM: Commerce
    chartMOB: Mobile
    chartDAT: Platform
    chartCPT: Portal
    chartDSY: Design
    chartRSH: Research
    chartBIL: Billing
    chartACL: Access
    chartSRH: Search
    chartRPT: Usage
    chartPAR: Partner
    chartAUD: Audit
    totalBudget: Total budget
    budgetByStatus: Budget by status
    timelineTicks: Apr 6|Apr 13|Apr 20|Apr 27|May 4|May 11
    timelineWeekdays: M|T|W|T|F|S|S
    today: Today
    launch: Launch
    finishDate: Finish
    startDate: Start
    previousStart: Previous start
    newStart: New start
    finishToStart: Finish-to-start
    calendarDays: Mon 6|Tue 7|Wed 8|Thu 9|Fri 10
    assistantTitle: AI assistant
    assistantShortTitle: AI
    assistantWelcome: Explore this view
    assistantPlaceholder: Ask about this view…
    assistantWorking: Reading this view
    assistantGridPrompt: Sum the selected budget cells.
    assistantGridAnswer: 'I summed the budgets for all {count} projects.'
    gridRenamedProject: Mobile launch
    assistantGridEditPrompt: 'Rename {project} to {name}.'
    assistantGridEditing: Updating project name…
    assistantGridEditAnswer: 'Renamed {project} to {name}.'
    assistantPivotPrompt: Sum the budget by status.
    assistantPivotAnswer: '{status} has the highest allocation.'
    assistantChartsPrompt: How much have we spent across all projects?
    assistantChartsAnswer: 'We’ve spent {percent} of the {budget} portfolio budget.'
    assistantGanttPrompt: What needs to finish before Customer portal starts?
    assistantGanttAnswer: '{predecessor} must finish before {project} can start.'
    assistantSchedulerPrompt: What is the new time for Customer portal?
    assistantSchedulerAnswer: '{project} starts {minutes} minutes earlier on {day}.'
    assistantKanbanPrompt: How much work is in review?
    assistantKanbanAnswer: '{count} projects are in review, averaging {progress} complete.'
  demoLabels:
    title: Project portfolio
    viewsLabel: Explore data views
    loading: Loading interactive demo…
    project: Project
    owner: Owner
    status: Status
    progress: Progress
    budget: Budget
    searchProjects: Search projects…
    all: All
    range: Range
    budgetRange: Min - Max
    chartTitle: Budget by project
    progressChartTitle: Progress by project
    statusChartTitle: Budget by status
    completed: Completed
    remaining: Remaining
    totalLabel: Visible portfolio
    projectsLabel: projects
    guidedAction: Show projects over $100k
    reset: Show all projects
    clearFilters: Clear filters
    sharedFilters: Filters apply to every view
    averageProgress: Avg progress
    pivotGroupBy: Group by
    budgetShare: Share of visible budget
    loadError: This view could not load. Try again.
    retry: Retry
    trial: Try Pro in your app
    ownerControl: 'Owner for {project}'
    statusControl: 'Status for {project}'
    statuses:
      not-started: Planned
      in-progress: In progress
      done: Done
      blocked: Blocked
  demoTabs:
    - id: grid
      name: Data grid
      icon: grid
      trialLink: /trial
    - id: gantt
      name: Gantt
      icon: gantt
      trialLink: /trial
    - id: scheduler
      name: Scheduler
      icon: calendarDays
      trialLink: /trial
    - id: pivot
      name: Pivot
      icon: pivot
      trialLink: /trial
    - id: kanban
      name: Kanban
      icon: columns
      trialLink: /trial
    - id: charts
      name: Charts
      icon: chart
  frameworks:
    - name: Vue
      icon: /vuejs.svg
      link: /guide/vue3/
    - name: Angular
      icon: /angular.svg
      link: /guide/angular/
    - name: React
      icon: /react.svg
      link: /guide/react/
    - name: Svelte
      icon: /svelte.svg
      link: /guide/svelte/
    - name: JavaScript
      icon: /js.svg
      link: /guide/
  aiAgents:
    label: AI Agents
    link: '#coding-agents'
    items:
      - name: Claude Code
        icon: /ai-agents/claude.svg
        link: https://github.com/revolist/skills/blob/main/docs/agents/claude-code.md
      - name: Codex
        icon: /ai-agents/openai.svg
        link: https://github.com/revolist/skills/blob/main/docs/agents/codex.md
      - name: Cursor
        icon: /ai-agents/cursor.svg
        link: https://github.com/revolist/skills/blob/main/docs/agents/cursor.md
      - name: GitHub Copilot
        icon: /ai-agents/githubcopilot.svg
        link: https://github.com/revolist/skills/blob/main/docs/agents/github-copilot.md

assistant:
  label: RevoGrid Pro · AI assistant
  title: Put AI to work in your grid.
  description: Fill cells, render artwork, and update rows with the AI assistant. Connect your own actions and cell renderers through the assistant protocol.
  demo: { text: Try the assistant, link: /demo/ai-agent }
  guide: { text: Explore the protocol, link: 'https://pro.rv-grid.com/guides/ai-assistant/custom-behavior/#2-add-one-application-action' }
  workspace: Marketing campaigns
  assistantName: AI assistant
  chaptersLabel: Choose a grid action
  queued: Queued
  review: In review
  live: Live
  columns: { campaign: Campaign, channel: Channel, brief: Brief, artwork: Artwork, status: Status }
  chapters:
    - { label: Fill cells, prompt: Write a brief for each campaign., complete: '{count} briefs filled' }
    - { label: Render assets, prompt: Add artwork to each campaign., complete: '{count} assets added' }
    - { label: Update status, prompt: Mark the campaigns as live., complete: '{count} campaigns live' }
  artTitles: [Alpine light, Pacific blue, Forest trail]
  campaigns:
    - { campaign: Alpine escape, channel: Social, brief: Explore the high peaks }
    - { campaign: Coast to coast, channel: Email, brief: Follow the shoreline }
    - { campaign: Into the forest, channel: Video, brief: Find a quieter trail }
    - { campaign: Summit series, channel: Social, brief: Catch the first light }
    - { campaign: Pacific days, channel: Email, brief: Plan a coastal escape }
    - { campaign: Trail notes, channel: Video, brief: Discover the backroads }

trust:
  kicker: Used by teams at
  title: Companies using RevoGrid

buildComparison:
  title: Why not just build your own data grid?
  description: We handle Excel-level complexity so you can spend less time maintaining a grid.
  options:
    - title: Build from scratch
      icon: tool
      headerIcon: personDigging
      items:
        - Clipboard parsing and cell mapping
        - Build cell, range, and bulk editing with validation
        - Edit history for undo, redo, and auditing
        - Virtual scrolling for rows and columns
        - Formula engine with cross-sheet dependency tracking
        - Regression testing and ongoing fixes
    - title: Use RevoGrid
      icon: circleCheck
      headerIcon: excavator
      items:
        - Paste data from spreadsheets and other apps
        - Catch invalid values in cell edits, bulk changes, and pasted data
        - Undo and redo edits, and review the audit trail
        - Virtualized scrolling across large row and column sets
        - Excel-style formulas with cross-sheet references
        - Grid fixes from the RevoGrid team
      note: We’ve spent 10 years building high-performance data grids and working through thousands of edge cases.
  action:
    text: Compare building vs. buying
    link: /build-vs-buy/

recommended:
  title: Engineered for
  details: Every Challenge.
  features:
    - title: Individuals
      icon:
        src: individual.svg
      details: Quickly build elegant and efficient data grids. Lightweight yet powerful architecture lets you easily scale as your needs grow.
    - title: Startups and Innovators
      icon:
        src: startup.svg
      details: Rapid prototyping with intuitive and extendable codebase. Agility to build robust data-driven applications in no time.
    - title: Enterprise Solutions
      icon:
        src: org.svg
      details: For large organizations managing massive datasets. Performance and scalability to handle even the most complex data tables.

# demos:
#   label: Live demos
#   title: Touch the product before you read about it
#   description: Every demo is interactive. Try editing cells, filtering data, resizing columns, and scrolling through large datasets.
#   items:
#     - title: Large Dataset
#       description: 100,000+ rows with smooth scrolling.
#       link: /demo/hr
#       type: dataset
#       target: _self
#     - title: Spreadsheet Editing
#       description: Selection, copy/paste, keyboard navigation, and inline editors.
#       link: /demo/task-board
#       type: editing
#       target: _self
#     - title: Custom Cell Types
#       description: Build badges, progress bars, ratings, dropdowns, and any custom renderer.
#       target: _self
#       link: /guide/column/types
#       type: custom
#     - title: Tree Data
#       description: Hierarchical rows with expandable children and nested aggregation.
#       link: /guide/tree-data
#       type: tree
#     - title: Column Grouping
#       description: Organize columns under multi-level group headers for complex data structures.
#       link: /guide/column/grouping
#       type: grouping
#     - title: Real-time Updates
#       description: Streaming data updates without full re-renders. Built for live dashboards.
#       link: /guide/realtime-updates
#       type: realtime

capabilities:
  title: Build data products people love to use.
  emphasis: people love
  description: Create focused tools, customer-facing apps, and enterprise platforms with spreadsheet-grade editing, advanced filtering, rich formatting, and flexible hierarchy.
  items:
    - id: editing
      title: Spreadsheet editing
      icon: edit
      link: '/guide/editing'
      description: Pick cell references in formulas, undo changes, format cells, and work across multiple ranges.
    - id: control
      title: Filtering & Data Control
      icon: filter
      link: '/demo/filtering'
      description: Sorting, resizing, selection, column movement, and advanced filters.
    - id: formatting
      title: Spreadsheet formatting
      icon: palette
      link: '/demo/context-menu'
      description: Progress bars, currency, and reusable presentation rules.
    - id: tree
      title: Tree data
      icon: tree
      link: '/demo/tree-data'
      description: Filterable hierarchy with persistent parent context.

developer:
  label: For developers
  title: Start simple. Customize deeply when you need it.
  description: RevoGrid is a single npm install away. A working grid takes a few lines of markup. Custom cells, virtual rows, column types, and row editing layer in as your application grows.
  actions:
    - text: Read docs
      link: /guide/
    - text: View examples
      link: /demo/task-board
      target: _self
  tabs:
    - id: angular
      label: Angular
      icon: /angular.svg
      lang: ts
      code: |
        # Install
        npm install @revolist/angular-datagrid

        // app.component.ts
        import { Component } from '@angular/core'
        import { RevoGrid } from '@revolist/angular-datagrid'

        @Component({
          selector: 'app-root',
          standalone: true,
          imports: [RevoGrid],
          template: `<revo-grid [columns]="columns" [source]="rows" />`
        })
        export class AppComponent {
          columns = [{ prop: 'value', name: 'Value' }]
          rows = [{ value: 120000 }, { value: 98000 }]
        }
    - id: react
      label: React
      icon: /react.svg
      lang: tsx
      code: |
        # Install
        npm install @revolist/react-datagrid

        // App.tsx
        import { RevoGrid } from '@revolist/react-datagrid'

        const columns = [{ prop: 'value', name: 'Value' }]
        const rows = [{ value: 120000 }, { value: 98000 }]

        export default function App() {
          return <RevoGrid columns={columns} source={rows} />
        }
    - id: vue
      label: Vue
      icon: /vuejs.svg
      lang: vue
      code: |
        __LT__!-- npm install @revolist/vue3-datagrid --__GT__
        __LT__!-- Grid.vue --__GT__
        __LT__template__GT__
          __LT__RevoGrid :columns="columns" :source="rows" /__GT__
        __LT__/template__GT__

        __LT__script setup__GT__
        import RevoGrid from '@revolist/vue3-datagrid'

        const columns = [{ prop: 'value', name: 'Value' }]
        const rows = [{ value: 120000 }, { value: 98000 }]
        __LT__/script__GT__
    - id: js
      label: JavaScript
      icon: /js.svg
      lang: js
      code: |
        # Install
        npm install @revolist/revogrid

        <!-- index.html -->
        __LT__revo-grid style="height: 220px"__GT____LT__/revo-grid__GT__

        // index.js
        import { defineCustomElements } from '@revolist/revogrid/loader'

        defineCustomElements()
        const grid = document.querySelector('revo-grid')
        grid.columns = [{ prop: 'value', name: 'Value' }]
        grid.source = [{ value: 120000 }, { value: 98000 }]
    - id: svelte
      label: Svelte
      icon: /svelte.svg
      lang: svelte
      code: |
        __LT__!-- npm install @revolist/svelte-datagrid --__GT__
        __LT__!-- App.svelte --__GT__
        __LT__script lang="ts"__GT__
          import { RevoGrid } from '@revolist/svelte-datagrid'

          const columns = [{ prop: 'value', name: 'Value' }]
          const source = [{ value: 120000 }, { value: 98000 }]
        __LT__/script__GT__

        __LT__RevoGrid {source} {columns} /__GT__

codingAgents:
  title: Build with AI agents. Backed by real tests.
  description: Give your coding agent framework-specific examples, implementation guidance and verification steps with RevoGrid Agent Skills.
  action:
    text: Set up Agent Skills
    link: /guide/ai-agents/
  benchmark:
    title: AI agent benchmark — first-attempt passes in the final round
    results:
      - { label: Task alone, score: '1/4' }
      - { label: Agent Skills, score: '4/4' }
      - { label: MCP, score: '4/4' }
      - { label: Skills + MCP, score: '4/4' }
    scope: '48 Codex submissions across three rounds in December 2026 on RevoGrid Core 4.35.0: editing validation and CSV export. Passes required TypeScript, a production build and browser checks. Results are specific to these two tasks.'
    action:
      text: Explore the benchmark
      link: /blog/revogrid-ai-agent-benchmark
  agentsLabel: Supported coding agents

feedback:
  label: What builders say
  title: Built into products. Praised in practice.
  description: From open-source adopters to Pro teams, builders call out the speed, flexibility, value, and people behind RevoGrid.
  items:
    - quote: One of the best value grid solutions compared to other grid libraries, especially in terms of pricing, performance, and large dataset handling.
      attribution: RevoGrid Pro customer
      source: Customer email
      size: featured
      tone: green
    - quote: Thank you for this amazing library, we are really impressed about the performance of the grid component.
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/141
      size: wide
      tone: blue
    - quote: Makes development a lot easier.
      attribution: RevoGrid Advanced customer
      source: Customer email
      size: compact
      tone: violet
    - quote: I have to add my voice that it is truly wonderful. Building it with StencilJS was a very smart strategy!
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/193
      size: medium
      tone: amber
    - quote: We are VERY happy with the PivotGrid.
      attribution: PivotGrid customer
      source: Customer email
      size: compact
      tone: green
    - quote: Thank you for this great revolutionary grid.
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/211
      size: medium
      tone: blue
    - quote: Very happy I upgraded, happy to support companies that listen and implement feedback.
      attribution: RevoGrid Advanced customer
      source: Customer email
      size: wide
      tone: violet
    - quote: Thanks for all the hard work on this great component!
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/129
      size: medium
      tone: amber
    - quote: Everything works great.
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/344
      size: compact
      tone: green
    - quote: You have a great product, RevoGrid.
      attribution: RevoGrid Pro customer
      source: Customer email
      size: medium
      tone: blue
    - quote: Awesome library!!
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/52
      size: compact
      tone: violet
    - quote: Congratulations for RevoGrid. It's really amazing.
      attribution: RevoGrid user
      source: GitHub
      link: https://github.com/revolist/revogrid/issues/172
      size: medium
      tone: amber

advanced:
  label: Advanced modules
  title: Same grid engine. Bigger product surfaces.
  description: Extend one typed data model into analytics, workflow, scheduling, and spreadsheet-grade tools.
  action:
    text: Explore modules
    link: /pro/#catalog
  items:
    - title: Master Detail
      catalogFeatureId: master-detail
      type: master-detail
      link: /demo/row-master
      thumbnail: /img/home-modules/master-detail.webp
      videoUrl: /video/master-detail.mp4
      description: Expand any row into a nested grid, form, or custom product view.
    - title: Formula Engine
      catalogFeatureId: formula
      type: formula
      link: /guide/cell/formula
      thumbnail: /img/home-modules/formula.webp
      videoUrl: /video/formula.mp4
      description: Evaluate spreadsheet formulas and grouping aggregations over live grid data.
    - title: History
      catalogFeatureId: history
      type: history
      link: /pro/
      thumbnail: /img/home-modules/history.webp
      videoUrl: /video/history.mp4
      description: Add dependable undo and redo across cell edits and multi-cell operations.
    - title: Advanced Filter
      catalogFeatureId: advanced-selection-filtering
      type: filter
      link: /demo/filtering
      thumbnail: /img/home-modules/filter.webp
      videoUrl: /video/filter-advance.mp4
      description: Combine value selection and conditions in one fast, scalable filtering workflow.
    - title: Pivot Table
      catalogProductId: pivot
      type: pivot
      link: /pivot
      thumbnail: /img/home-modules/pivot.webp
      videoUrl: /video/pivot.mp4
      description: Analyze live grid data with drag-and-drop dimensions, aggregation, drill-down, filters, and totals.
    - title: Event Scheduler
      catalogProductId: scheduler
      type: scheduler
      link: /jsscheduler
      thumbnail: /img/home-modules/scheduler.webp
      videoUrl: /video/event-scheduler.mp4
      description: Schedule people, rooms, and equipment with resource timelines, conflicts, and drag-to-reschedule.
    - title: Kanban Board
      catalogProductId: kanban
      type: kanban
      link: /kanban
      thumbnail: /img/home-modules/kanban.webp
      videoUrl: /video/kanban-demo.mp4
      description: Project shared data into virtualized workflow columns, swimlanes, and WIP rules.
    - title: Gantt Charts
      catalogProductId: gantt
      type: gantt
      link: /gantt
      thumbnail: /img/home-modules/gantt.webp
      videoUrl: /video/gantt-demo.mp4
      description: Coordinate timelines, dependencies, milestones, and resources on the same data model.

comparison:
  action:
    text: Should you build your own data grid?
    link: /build-vs-buy/
  label: Why RevoGrid
  title: More powerful than basic tables. Easier to adopt than heavy enterprise suites.
  columns:
    - Feature
    - Simple table libs
    - RevoGrid
    - Enterprise suites
    - Custom in-house
  rows:
    - [Row and column virtualization, no, yes, yes, partial]
    - [Spreadsheet-style UX, no, yes, yes, partial]
    - [Custom cell renderers, partial, yes, yes, yes]
    - [Plugin architecture, no, yes, partial, partial]
    - [All major frameworks, partial, yes, yes, partial]
    - [Advanced modules, no, Pro plans, yes, no]
    - [Simple per-developer licensing, not applicable, yes, complex, not applicable]
    - [Self-serve purchase, yes, yes, sales-led, not applicable]
    - [Time to first grid, minutes, minutes, days, weeks]

faq:
  label: FAQ
  title: Common questions
  items:
    - q: Can I use RevoGrid in a SaaS product?
      a: Yes. Commercial plans cover production SaaS applications. Your end users can use the product without any additional licensing.
    - q: Which frontend frameworks does RevoGrid support?
      a: RevoGrid supports React, Vue, Angular, Svelte, JavaScript, and TypeScript-oriented projects from the same grid foundation.
    - q: Is RevoGrid a good JavaScript data grid for AI-assisted coding?
      a: RevoGrid provides Agent Skills for development workflows and an optional MCP server for version-aware documentation. Use the skill relevant to your task and verify generated changes against the installed package types and browser tests.

finalCta:
  title: Build your next complex data interface with RevoGrid.
  description: Start with the core grid today. Add Pivot, Gantt, and advanced modules as your product grows.
  note: Per-developer licensing. No deployment counting. Upgrade anytime.
  actions:
    - text: View demos
      link: /demo/
      variant: primary
      # target: _self
    - text: View pricing
      link: /pricing
      variant: secondary
    - text: Get Pro Trial
      link: /trial
      variant: secondary
    - text: View docs
      link: /guide/
      variant: ghost
---
