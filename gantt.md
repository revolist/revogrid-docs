---
title: "JavaScript Gantt Chart Component | RevoGrid Gantt"
titleTemplate: false
description: RevoGrid Gantt is a fast JavaScript Gantt chart for data-heavy web apps, with virtualization, dependencies, resources, critical path, and a live 10,000-task demo.
head:
  - - meta
    - name: keywords
      content: RevoGrid Gantt, RevoGrid Gantt JavaScript Gantt chart, JavaScript Gantt chart, Gantt chart JS, JavaScript Gantt chart library, fast Gantt chart, high performance Gantt chart, virtualized Gantt, Gantt chart large datasets, Gantt thousands of tasks, SaaS Gantt component, React Gantt chart, Vue Gantt chart, Angular Gantt chart
sidebar: false
aside: false
editLink: false
footer: true
prev: false
next: false
pageClass: gantt-page-doc
layout: custom
breadcrumbs: false
commercialFaqKeys:
  - build-vs-buy
  - trial
  - source-access
  - application-limits
ganttLanding:
  catalogProductId: gantt
  hero:
    eyebrow: RevoGrid Gantt
    title: JavaScript Gantt chart for large project plans
    description: Edit tasks, link dependencies, and reschedule work in an interactive Gantt chart. Explore critical paths, baselines, and milestones in the live showcase.
    actions:
      - label: Try the Gantt showcase
        href: /demo/gantt
        arrow: true
      - label: Get Pro Trial
        href: /trial
        variant: secondary
    badges: []
  preview:
    enabled: true
    kind: tour
    title: Product launch
    tour:
      labels:
        project: Launch plan
        owner: Owner
        today: Today
        launch: Launch
        timelineTicks: May 25|Jun 1|Jun 8|Jun 15|Jun 22|Jun 29
        timelineWeekdays: M|T|W|T|F|S|S
        assistantTitle: AI assistant
        assistantShortTitle: AI
        assistantWelcome: Plan your launch
        assistantPlaceholder: Ask about this schedule…
        assistantWorking: Updating the launch plan
      summaries: [Product delivery, Launch readiness]
      tasks: [Design, Implementation, Test fixtures, Release notes, Validation, Rollout, Copy review, Localization, Support guide, Team briefing]
      baseline: Approved baseline
      steps:
        - label: Dependencies
          prompt: Link validation to implementation, then start rollout after validation.
          result: Two finish-to-start links added.
        - label: Progress
          prompt: Mark implementation 75% complete.
          result: Implementation updated from 25% to 75%.
        - label: Critical path
          prompt: Which tasks determine our launch date?
          result: Design, implementation, validation and rollout drive the launch. Release notes have slack.
        - label: Scheduling
          prompt: Give implementation three more days and reschedule its successors.
          result: Validation moved three days. Launch is now June 24.
        - label: Baseline
          prompt: Compare the new schedule with our approved plan.
          result: Launch moved from June 21 to June 24, three days past baseline.
  demos:
    id: live-gantt-demos
    kicker: Live demos
    title: Explore the Gantt
    description: Open a project to try a planning workflow in the live chart.
    items:
      - title: Complete Gantt workspace
        icon: gantt
        accent: '#8663df'
        description: Edit tasks, move timeline bars, and follow a release from its first task to its final milestone.
        href: /demo/gantt
        media: /video/gantt-workspace-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/workspace-poster.webp
      - title: Advanced dependencies
        icon: links
        accent: '#3486cf'
        description: Link tasks, set lead or lag, and see how a change affects the next task.
        href: https://demo.rv-grid.com/gantt-dependencies-advanced/ts
        media: /video/gantt-dependencies-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/dependencies.webp
      - title: Resource planning
        icon: users
        accent: '#149c84'
        description: Assign people to tasks and find the days when demand exceeds their capacity.
        href: https://demo.rv-grid.com/gantt-resource-planning/ts
        media: /video/gantt-resources-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/resources.webp
        mediaInset: clamp(8px, 1vw, 14px)
      - title: Critical path
        icon: tree
        accent: '#dd5476'
        description: Trace the tasks that determine the finish date and see where the plan has slack.
        href: https://demo.rv-grid.com/gantt-critical-path-analysis/ts
        media: /video/gantt-critical-path-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/critical-path.webp
      - title: Baseline comparison
        icon: pivot
        accent: '#b67c22'
        description: Compare current task bars with the approved schedule to spot shifts in start and finish dates.
        href: https://demo.rv-grid.com/gantt-baseline/ts
        media: /video/gantt-baselines-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/baselines.webp
      - title: 10,000-task large-data Gantt
        icon: grid
        accent: '#6180c8'
        description: Scroll through 10,000 tasks and 19,796 dependencies across a three-month timeline.
        href: /demo/gantt-big-data
        media: /video/gantt-large-project-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/large-project.webp
  features:
    id: features
    kicker: Visual product tour
    title: See the planning workflows your users can run.
    description: Every visual below comes from a working RevoGrid Gantt example. Open the live demo to edit the schedule, inspect the data model, and test the interaction in your browser.
    items:
      - icon: '01'
        title: Complete planning workspace
        description: Edit the task tree and custom columns while the synchronized timeline handles drag, resize, progress, milestones, assignments, dependencies, and zoom.
        tags: [Hierarchy, Drag and resize, Milestones]
        media: /video/gantt-schedule-review-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/schedule-review-poster.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt workspace zooming into the launch schedule
        href: https://demo.rv-grid.com/gantt-showcase/ts?theme=light
        cta: Open the full showcase
        featured: true
      - icon: '02'
        title: Dependencies with lead and lag
        description: Model finish-to-start, start-to-start, finish-to-finish, and start-to-finish links, then validate and edit their lead or lag directly in the plan.
        tags: [FS / SS / FF / SF, Lead and lag, Validation]
        media: /video/gantt-dependencies-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/dependencies.webp
        mediaAspect: 15 / 7
        mediaAlt: Advanced RevoGrid Gantt dependency example with multiple connector types
        href: https://demo.rv-grid.com/gantt-dependencies-advanced/ts?theme=light
        cta: Try advanced dependencies
      - icon: '03'
        title: Critical path and total slack
        description: Highlight the chain that controls the finish date and expose early dates, late dates, and total slack alongside noncritical work.
        tags: [Critical path, Total slack, Schedule risk]
        media: /video/gantt-critical-path-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/critical-path.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt critical path analysis with the release milestone and parallel tasks
        href: https://demo.rv-grid.com/gantt-critical-path-analysis/ts?theme=light
        cta: Inspect critical-path analysis
      - icon: '04'
        title: Baselines and variance
        description: Capture an approved plan, overlay baseline bars, and compare start, finish, duration, and progress variance as the live schedule changes.
        tags: [Approved plans, Variance, Baseline bars]
        media: /video/gantt-baselines-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/baselines.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt comparing the current schedule with an approved baseline
        href: https://demo.rv-grid.com/gantt-baseline/ts?theme=light
        cta: Compare a baseline
      - icon: '05'
        title: Resources, capacity, and cost
        description: Assign multiple resources, calculate assignment cost, reveal over-allocation, and switch to a capacity view with deterministic auto-leveling.
        tags: [Assignments, Capacity, Auto-leveling]
        media: /video/gantt-resources-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/resources.webp
        mediaInset: clamp(8px, 1vw, 14px)
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt resource load view with capacity and over-allocation bars
        href: https://demo.rv-grid.com/gantt-resource-planning/ts?theme=light
        cta: Explore resource planning
      - icon: '06'
        title: Constraints and deadlines
        description: Combine start and finish constraints with deadline markers and warnings so the schedule explains when authored dates cannot be satisfied.
        tags: [Eight constraint types, Deadlines, Diagnostics]
        media: /video/gantt-constraints-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/constraints.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt constraint windows, deadline markers, and warning states
        href: https://demo.rv-grid.com/gantt-constraints-deadlines/ts?theme=light
        cta: Test constraint handling
      - icon: '07'
        title: Progress, actuals, and effort modes
        description: Track actual dates and remaining duration with fixed-duration, fixed-work, and fixed-units scheduling behavior.
        tags: [Actuals, Remaining work, Effort modes]
        media: /video/gantt-progress-work-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/progress-work.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt progress and work example with fixed scheduling modes
        href: https://demo.rv-grid.com/gantt-progress-work/ts?theme=light
        cta: Open progress and work
      - icon: '08'
        title: Split-task scheduling
        description: Pause and resume work inside one task span while preserving planned working duration and dependency-aware scheduling.
        tags: [Split ranges, Working time, Dependencies]
        media: /video/gantt-split-tasks-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/split-tasks.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt task bars split into multiple working ranges
        href: https://demo.rv-grid.com/gantt-split-tasks/ts?theme=light
        cta: Try split tasks
      - icon: '09'
        title: Production task editor
        description: Use the packaged task dialog for general fields, predecessors, resources, advanced scheduling, notes, and application-defined tabs.
        tags: [Editor schema, Assignments, Custom tabs]
        media: /video/gantt-task-editor-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/task-editor.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt task editor dialog with workflow status and scheduling tabs
        href: https://demo.rv-grid.com/gantt-task-editor-form/ts?theme=light
        cta: Open the task editor
      - icon: '10'
        title: Product controls and export
        description: Combine undo and redo, read-only or locked tasks, localized dates, custom visuals, JSON project snapshots, and grid export workflows.
        tags: [History, Permissions, JSON / Excel / CSV]
        media: /video/gantt-production-preview.mp4
        mediaKind: video
        poster: /img/gantt-features/previews/production.webp
        mediaAspect: 15 / 7
        mediaAlt: RevoGrid Gantt production workspace with read-only controls and project snapshot actions
        href: https://demo.rv-grid.com/gantt-production-patterns/ts?theme=light
        cta: Review production patterns
  positioning:
    id: gantt-performance
    kicker: Performance at scale
    title: Scrolling a 10,000-task Gantt chart
    description: Our 10,000-task project with 19,796 dependencies scrolled vertically at a median of 60 FPS in the December 2026 benchmark (60 FPS cap, five runs in Chromium on an Apple M1 Pro).
    actions:
      - label: Open 10,000-task demo
        href: /demo/gantt-big-data
      - label: Run browser benchmark
        href: https://gantt.rv-grid.com/?example=benchmark
        variant: secondary
      - label: View methodology and results
        href: /benchmarks/gantt
        variant: secondary
    diagram:
      lightSrc: /img/gantt-features/performance-viewport.webp?v=spacing
      darkSrc: /img/gantt-features/performance-viewport-dark.webp?v=spacing
      alt: The Gantt viewport scrolls vertically through tasks and horizontally through dates. The highlighted rows and timeline columns are rendered, and task fields such as owner, status, and dates remain editable in the grid.
  integrations:
    id: integrations
    kicker: Integrations
    title: JavaScript, React, Vue, Angular, and Svelte Gantt support.
    description: Ship the same scheduling experience across JavaScript, React, Vue, Angular, and Svelte projects.
    items:
      - icon: JS
        iconSrc: /js.svg
        name: JavaScript
        badge: Web Component
      - icon: React
        iconSrc: /react.svg
        name: React
        badge: Integration guide
        href: /gantt/react-gantt-component
      - icon: Vue
        iconSrc: /vuejs.svg
        name: Vue
        badge: Integration guide
        href: /gantt/vue-gantt-component
      - icon: Ng
        iconSrc: /angular.svg
        name: Angular
        badge: Integration guide
        href: /gantt/angular-gantt-component
      - icon: Sv
        iconSrc: /svelte.svg
        name: Svelte
        badge: Web Component

  featureComparison:
    id: gantt-feature-comparison
    kicker: Feature comparison
    title: Gantt capabilities for embedded planning software.
    description: Compare the core scheduling features product teams usually need before choosing a JavaScript Gantt chart component.
    columns: [Feature, RevoGrid Gantt, Product value]
    rows:
      - feature: Hierarchy and milestones
        revogrid: Task trees, summaries, rollups, and milestone task types
        note: Model a real work breakdown structure instead of a flat list.
      - feature: Dependencies
        revogrid: FS, SS, FF, and SF links with lead, lag, and validation
        note: Model real sequencing rules instead of only drawing bars.
      - feature: Scheduling direction
        revogrid: Forward, project-finish, automatic, and manual scheduling
        note: Preserve authored dates or let the engine recalculate the plan.
      - feature: Constraints and deadlines
        revogrid: Start and finish constraints, deadline markers, and diagnostics
        note: Explain schedule conflicts before they become delivery surprises.
      - feature: Critical path
        revogrid: Critical path, early and late dates, and total slack
        note: Show which work controls the delivery date.
      - feature: Baselines
        revogrid: Baseline bars plus start, finish, duration, and progress variance
        note: Compare original commitments with the latest forecast.
      - feature: Resources
        revogrid: Assignments, costs, capacity, warnings, and auto-leveling
        note: Connect tasks to people, crews, rooms, machines, or teams.
      - feature: Calendars
        revogrid: Project, task, and resource calendars with working time and holidays
        note: Account for non-working days, holidays, and business calendars.
      - feature: Drag and resize
        revogrid: Task creation, move, resize, progress, and dependency editing
        note: Let users reschedule work directly in the Gantt view.
      - feature: Progress and work
        revogrid: Actual dates, remaining duration, and three effort modes
        note: Track execution and effort-driven changes without leaving the plan.
      - feature: Split tasks
        revogrid: Multiple working ranges inside one scheduled task
        note: Pause and resume work without inventing artificial tasks.
      - feature: Task editing
        revogrid: Inline cells plus a schema-driven multi-tab task dialog
        note: Fit simple edits and detailed planning into the same workflow.
      - feature: History and permissions
        revogrid: Undo and redo, project read-only mode, and locked tasks
        note: Add production safeguards around high-impact schedule changes.
      - feature: Custom columns
        revogrid: RevoGrid column, cell, and plugin customization
        note: Keep domain-specific fields beside the timeline.
      - feature: Export
        revogrid: JSON project snapshots plus RevoGrid CSV and Excel workflows
        note: Move schedule data into reporting, handoff, and audit workflows.
      - feature: Performance at scale
        revogrid: Row and column virtualization with a live 10,000-task demo
        note: Keep large task tables and wide timelines responsive while rendering the visible viewport.
  useCases:
    id: gantt-use-cases
    kicker: Use cases
    title: Where teams embed RevoGrid Gantt.
    description: Use RevoGrid Gantt when planning belongs inside an operational product, not in a separate project-management tab.
    benefits:
      label: Explore the complete Gantt use-case library
      href: /gantt/use-cases
    items:
      - title: Construction
        description: Coordinate crews, phases, inspections, suppliers, and handoffs with project schedules tied to live business data.
        media: /video/gantt-use-cases/construction.mp4
        mediaKind: video
        poster: /img/gantt-use-cases/previews/construction.webp
        mediaAlt: Riverbank Apartments project schedule in Construction Operations with contract award, design, procurement, and fabrication phases
        href: /demo/construction-operations
        cta: Open the Construction Operations demo
      - title: ERP
        description: Add work orders, production plans, delivery milestones, and dependency-aware timelines to enterprise resource planning screens.
        media: /video/gantt-use-cases/erp.mp4
        mediaKind: video
        poster: /img/gantt-use-cases/previews/erp.webp
        mediaAlt: Real RevoGrid Gantt ERP view with work orders, production status, linked operations, an approved baseline, and delivery commitments
        href: /gantt/erp-gantt
        cta: Explore ERP planning
      - title: PSA
        description: Plan client projects, consultants, milestones, budgets, and delivery capacity inside professional services software.
        media: /video/gantt-use-cases/professional-services.mp4
        mediaKind: video
        poster: /img/gantt-use-cases/previews/professional-services.webp
        mediaAlt: Real RevoGrid Gantt professional-services view with client engagements, consultant assignments, budget context, milestones, and capacity risk
        href: /gantt/professional-services-gantt
        cta: Explore services delivery
      - title: Resource Planning
        description: Assign people, teams, rooms, equipment, or production lines and expose workload context next to task dates.
        media: /video/gantt-use-cases/resource-planning.mp4
        mediaKind: video
        poster: /img/gantt-use-cases/previews/resource-planning.webp
        mediaAlt: Real RevoGrid Gantt resource-planning view with assignments, allocation units, shared facilities, workload conflicts, and release milestones
        href: /gantt/resource-planning
        cta: Explore capacity planning
  faq:
    id: gantt-faq
    kicker: FAQ
    title: RevoGrid Gantt questions
    items:
      - q: What is RevoGrid Gantt?
        a: RevoGrid Gantt is an embeddable JavaScript Gantt chart component for building editable project-planning and scheduling workflows in web applications. It supports TypeScript, React, Vue, Angular, Svelte, and plain JavaScript integrations.
      - q: Is RevoGrid Gantt a full Microsoft Project clone?
        a: No. RevoGrid Gantt supports familiar Microsoft Project-style planning concepts, but it is designed as an embeddable, grid-first web component for SaaS applications rather than a full desktop Project clone.
      - q: Does it support React?
        a: Yes. RevoGrid Gantt can be used in React applications and also supports JavaScript, Vue, Angular, and Svelte projects.
      - q: Does it support dependencies?
        a: Yes. RevoGrid Gantt supports task dependencies including finish-to-start, start-to-start, finish-to-finish, and start-to-finish relationships.
      - q: Can it handle large task lists?
        a: Yes. RevoGrid Gantt uses row and column virtualization for large editable task tables and wide timelines. The live large-data demo contains 10,000 tasks and 19,796 dependencies; production performance still depends on hierarchy, scheduling rules, custom cells, and target hardware.
      - q: Is it included in Pro Advanced?
        a: Yes. RevoGrid Gantt is part of the Pro Advanced bundle.
  evaluation:
    id: gantt-pricing-trial
    kicker: Pricing and trial
    title: Evaluate the complete Gantt module before purchase.
    description: Gantt is included in RevoGrid Pro Advanced. Licensing is per front-end developer, with no runtime royalties, server license, deployment counting, or end-user seat fees under the current plan.
    priceLabel: Pro Advanced current USD price
    items:
      - title: 30-day trial
        description: The public trial lasts 30 days and installs immediately with no account, form, approval, or credit card required. Start with public demos, then validate Pro behavior inside your application.
      - title: Unlimited production usage
        description: One licensed developer seat can ship the module in production without per-deployment or per-end-user charges, subject to the license terms.
      - title: Full Advanced bundle
        description: The same plan includes Gantt, Pivot, the plugin API, typed source access, private repository access, priority support, and engineering guidance.
    actions:
      - label: Get Pro Trial
        href: /trial
      - label: Review all pricing
        href: /pricing
        variant: secondary
  linkSections:
    id: gantt-resources
    kicker: Gantt resources
    title: Gantt chart examples, guides and comparisons
    description: Find framework source code, industry schedules and worked examples of critical paths, resource assignments and baseline variance.
    sections:
      - title: Practical Gantt tutorials
        items:
          - label: Import Microsoft Project XML and MPP
            href: /blog/react-gantt-microsoft-project-import
          - label: Resolve resource overallocation
            href: /blog/javascript-gantt-resource-leveling
          - label: Holidays, split shifts and working calendars
            href: /blog/javascript-gantt-working-calendars
      - title: Gantt articles
        items:
          - label: Benefits of an Embedded Gantt Chart
            href: /gantt/benefits-of-gantt-chart
          - label: Best JavaScript Gantt Libraries
            href: /blog/best-js-gantt-in-2026
          - label: How Gantt Scheduling Works
            href: /blog/how-scheduling-works
          - label: Gantt Planning After Project Online Retirement
            href: /blog/ms-project-gantt-whats-next
          - label: Build or buy a React Gantt chart
            href: /blog/react-gantt-chart-component-build-vs-buy
          - label: Edit Gantt tasks with the keyboard
            href: /blog/gantt-keyboard-task-editing
          - label: JavaScript Gantt Dependencies
            href: /blog/javascript-gantt-chart-dependencies
      - title: Frameworks and scale
        items:
          - label: Run the React Gantt starter
            href: /gantt/react-gantt-component#starter
          - label: Run the Angular Gantt starter
            href: /gantt/angular-gantt-component#starter
          - label: Run the Vue Gantt starter
            href: /gantt/vue-gantt-component#starter
          - label: Explore 10,000 linked tasks
            href: /gantt/javascript-gantt-large-datasets
      - title: Gantt alternatives
        items:
          - label: Microsoft Project Gantt Alternative
            href: /compare/microsoft-project-gantt-alternative
          - label: DHTMLX Gantt Alternative
            href: /compare/dhtmlx-gantt-alternative
          - label: Bryntum Gantt Alternative
            href: /compare/bryntum-gantt-alternative
          - label: Syncfusion Gantt Alternative
            href: /compare/syncfusion-gantt-alternative
      - title: Industry solutions
        items:
          - label: All Gantt Use Cases
            href: /gantt/use-cases
          - label: Gantt for SaaS
            href: /gantt/saas-gantt
          - label: Gantt for ERP
            href: /gantt/erp-gantt
          - label: Professional Services Gantt
            href: /gantt/professional-services-gantt
          - label: Construction Gantt
            href: /gantt/construction-gantt
          - label: Manufacturing Gantt
            href: /gantt/manufacturing-gantt
          - label: Resource Gantt Chart
            href: /gantt/resource-planning
          - label: Gantt for Internal Tools
            href: /gantt/internal-tools-gantt
      - title: Feature guides
        items:
          - label: Gantt Critical Path
            href: /gantt/critical-path
          - label: Gantt Baselines
            href: /gantt/baselines
          - label: Gantt Resource Scheduling
            href: /gantt/resource-scheduling
  advancedCallout:
    title: Gantt is part of the Pro Advanced bundle.
  cta:
    title: Add fast, large-scale Gantt scheduling without building it from scratch.
    description: Embed RevoGrid Gantt, validate it with the 10,000-task demo, customize it for your product UI, and keep every scheduling interaction under your control.
    primaryHref: /demo/gantt
    primaryLabel: View Demo
    secondaryHref: /trial
    secondaryLabel: Get Pro Trial
---

<script lang="ts" setup>
import GanttPageLayout from './gantt/GanttPageLayout.vue'
</script>

<GanttPageLayout />
