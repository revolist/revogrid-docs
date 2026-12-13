---
title: "Import Microsoft Project XML and MPP into React Gantt"
description: 'Import Microsoft Project XML and MPP14 into a React Gantt chart with RevoGrid. Try the live demo, review supported fields, edit tasks, and export XML.'
excerpt: 'Bring an existing Microsoft Project schedule into your React app. Try the import, edit a task, and export XML with the supported fields intact.'
cardTitle: 'Import Microsoft Project into React'
image: /blog/product-screenshots/react-gantt-microsoft-project-import.jpg
imageAlt: 'Microsoft Project sample in RevoGrid Gantt, with editable tasks, progress, and a linked timeline.'
socialImage: /blog/product-screenshots/react-gantt-microsoft-project-import.jpg
outline: deep
date: 2026-12-03
publicationOrder: 4
dateModified: 2026-12-07
author: RevoGrid Team
category: Gantt
tags:
  - Gantt
  - React
  - Microsoft Project
  - Import
  - Export
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/react-gantt-microsoft-project-import
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/react-gantt-microsoft-project-import
---

<script setup>
import DemoWidgetFrame from '../.vitepress/theme/DemoWidgetFrame.vue';
</script>

# Import Microsoft Project XML and MPP into a React Gantt chart

If a customer has already built a schedule in Microsoft Project, asking them to enter every task again is a poor start. A file import lets them bring that work into your React app and continue editing it there.

::: info Note
[RevoGrid Gantt](/gantt) has an optional Microsoft Project adapter that reads Project XML and native MPP14 files. It turns the supported schedule data into an editable task grid and timeline, then exports the updated project as XML. The main integration decisions are what to show before replacing the current schedule and how to explain fields that the converter cannot preserve.
:::

![Microsoft Project sample in RevoGrid Gantt, with editable tasks, progress, and a linked timeline.](/blog/product-screenshots/react-gantt-microsoft-project-import.jpg)

*The Microsoft Project demo after importing the sample XML. Task details and the Gantt timeline share the same schedule.*

## Try Microsoft Project import and XML export

The live React demo runs conversion in your browser. You can try it with the included XML sample before choosing a file of your own.

1. Choose **Import sample XML** to load the website-launch schedule.
2. Edit a task name or its progress in the grid.
3. Choose **Export current XML** and inspect the downloaded file for your change.

<DemoWidgetFrame demo="gantt-microsoft-project" framework="react" :initial-height="640" title="Import Microsoft Project XML and edit the schedule in RevoGrid Gantt" />

[Open the Microsoft Project demo in a full window](https://demo.rv-grid.com/gantt-microsoft-project/react).

::: info Note
This demo applies an import immediately. The [companion React app](https://github.com/revolist/revogrid-docs/tree/main/examples/gantt-workflows/microsoft-project) adds a preview with **Apply** and **Cancel**, which is useful when an import would replace an existing plan. **Exports use XML; native MPP export is unsupported.**
:::

To run the companion, follow its [setup instructions](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/microsoft-project/README.md). It uses the optional adapter built from licensed RevoGrid Pro source. The adapter is separate from the public Gantt trial package; the [Gantt installation guide](https://pro.rv-grid.com/guides/gantt/introduction/installation/) covers package access.

## Which Microsoft Project formats can you import and export?

| Input or output       | Current support   | Application response                                |
| --------------------- | ----------------- | --------------------------------------------------- |
| Microsoft Project XML | Import and export | Review the mapped fields and warnings               |
| MPP14                 | Import only       | Review additional native-import losses              |
| MPP8, MPP9, MPP12     | Unsupported       | Show `unsupported-mpp-version`; ask for Project XML |
| Encrypted MPP         | Unsupported       | Show `encrypted-mpp-not-supported`                  |
| Native `.mpp` export  | Unsupported       | Offer XML export                                    |

The importer detects native MPP from its compound-document signature. A browser `File` already supplies the `text()` and `arrayBuffer()` methods it needs. If you provide a custom file-like object, include binary access for MPP; XML-only input can use `name` and `text()`.

An invalid native file produces `invalid-mpp`. Invalid XML and XML without importable tasks also raise errors. Show the error beside the file picker and keep the current project open so the user can try another file.

The [Microsoft Project format reference](https://pro.rv-grid.com/guides/gantt/features/microsoft-project/) documents this support matrix.

## Parse first, then let the user apply

Use the standalone converter to prepare a preview without changing the displayed schedule:

```ts
import { importMicrosoftProjectFile } from '@revolist/revogrid-gantt-msp';

const result = await importMicrosoftProjectFile(file, {
  projectId: 'machine-rollout',
  currency: 'EUR',
  timeZone: 'UTC',
});

// Let the user review the result before replacing the current schedule.
setPreview(result);
```

The result contains a `ProjectSnapshot` and structured warnings. Show the task and dependency counts, the warnings, and an Apply/Cancel choice. The complete React component handles rejected files and keeps the preview tied to the most recently selected file, even if an earlier parse finishes later.

`GanttMspImportPlugin.importFile()` converts and applies in one call. Use that method when immediate replacement fits the interface; use the standalone converter when the user needs a review step.

On Apply, the companion passes the imported tasks through the React grid wrapper. It maps `progressPercent` to the task-row `percentDone` field and supplies `ganttDependencies`, `ganttCalendars`, `ganttResources`, `ganttAssignments`, and `ganttBaselines`. The project is mounted with a new React key when a replacement is accepted; ordinary renders retain its state.

Both review panels are in [ImportProject.tsx](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/microsoft-project/src/ImportProject.tsx). Conversion stays local in this example. Add your application's save flow after the user accepts the imported schedule.

## Walk through the React companion

The companion uses a separate machine-rollout sample so you can check a small, predictable schedule:

| Check               | Expected result                                                                  |
| ------------------- | -------------------------------------------------------------------------------- |
| Tasks               | Four: rollout summary, Commission machine, Write handover notes, Ready milestone |
| Dependencies        | Two finish-to-start links                                                        |
| Calendars           | One generated Monday–Friday calendar                                             |
| Baselines           | The first baseline for the handover task                                         |
| Commission duration | 16 hours                                                                         |
| Commission progress | 50%                                                                              |
| Import warning      | `default-calendar-created`                                                       |

First preview the sample and cancel: no active project should be replaced. Preview it again and apply. Change **Commission machine** to **Commission line A**, then prepare and download XML. The exported task name should contain the edit. Reimport that XML to compare the supported fields.

Once that works, try a representative customer file and compare it with the original project. The small XML sample covers this workflow; a production schedule may depend on fields listed below.

## Which fields survive the conversion?

Here is what the current adapter retains from each format:

| Data                                       | XML import                               | Native MPP14 import             |
| ------------------------------------------ | ---------------------------------------- | ------------------------------- |
| Task names, hierarchy, dates and durations | Mapped                                   | Mapped                          |
| Summary tasks and milestones               | Mapped                                   | Mapped                          |
| FS, SS, FF and SF dependency relationships | Mapped                                   | Mapped                          |
| Dependency lead/lag                        | Not retained; lag becomes zero           | Not retained; lag becomes zero  |
| Completion progress                        | Mapped                                   | Defaults to zero                |
| Notes                                      | Mapped                                   | Omitted                         |
| First task baseline                        | Mapped when exposed by the XML converter | First-baseline dates mapped     |
| Additional baselines                       | Not retained                             | Omitted                         |
| Microsoft Project working calendars        | Replaced by a standard calendar          | Replaced by a standard calendar |
| Resources and assignments                  | Not imported by this adapter             | Omitted                         |

Both formats need separate handling for resources and calendars. Native MPP returns `unsupported-fields` for its omissions; XML warns when a default calendar is created. The warnings describe conversion decisions, but do not list every unsupported field. Use the table when deciding whether a customer's schedule can be migrated.

The mapping is date-based. Intraday timestamps, custom fields, constraints, costs, and scheduling options also need comparison with the source file. File conversion and schedule calculation have separate rules; the [scheduling compatibility guide](https://pro.rv-grid.com/guides/gantt/scheduling/compatibility/) explains the latter.

## Restore the working calendar and resource assignments

A generated Monday–Friday calendar can move the finish date of a project that originally used holidays, night shifts, or separate resource calendars. The companion enables `excludeHolidaysFromDuration: true`, so its active calendar affects scheduling after Apply.

For a migration, recreate the original calendars and assign their IDs to tasks and resources. Bring resources and assignments in through your application data. Then compare milestones, durations, progress, dependencies, and the project finish with Microsoft Project.

The [working-calendar tutorial](/blog/javascript-gantt-working-calendars) shows inherited weeks and exceptions. Once the actual resources and assignments are in place, [resource leveling](/blog/javascript-gantt-resource-leveling) can help resolve capacity conflicts.

## Export the effective schedule after editing

After an edit, export the current schedule. Reusing the original `result.project` would put the old task names and dates back into the file.

The companion reads the project collections from the active `GanttPlugin`. A temporary `captureBaseline()` supplies the effective dates, durations in hours, and progress after scheduling and summary rollup. This capture does not add a saved baseline to the project.

<<< @/examples/gantt-workflows/microsoft-project/src/currentSchedule.ts

Then convert that current snapshot:

```ts
import { exportMicrosoftProjectXml } from '@revolist/revogrid-gantt-msp';

const current = await currentSchedule(grid);
const exported = exportMicrosoftProjectXml(current);

// Present exported.warnings before offering exported.xml for download.
setExported(exported);
```

XML export remaps task IDs to numeric Project UIDs when needed. It omits resources, assignments, non-default calendars, and dependency lag, and considers only the first baseline. Open the exported XML in the target application and check those supported fields against the edited schedule.

Keep the complete JSON project snapshot for your application's own saves. Use XML for exchanging the supported schedule data with Microsoft Project, and apply your normal authorization and revision checks when saving to a server.

To add the editable timeline to an existing app, follow the [React Gantt integration guide](/gantt/react-gantt-component). Keep the [Microsoft Project format reference](https://pro.rv-grid.com/guides/gantt/features/microsoft-project/) beside your migration sample as you decide which fields to import, rebuild, or leave out.
