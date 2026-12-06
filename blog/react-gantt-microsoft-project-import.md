---
title: 'Import Microsoft Project Files into a React Gantt Chart: XML, MPP, and Conversion Limits'
description: 'Import Microsoft Project XML or MPP14 into RevoGrid Gantt, review conversion warnings, edit tasks, and export XML. Understand the fields that do not round-trip.'
excerpt: 'Treat a Project import as a conversion to review. Preserve the supported schedule data, expose what is lost, and export the edited schedule as XML.'
cardTitle: 'Import Microsoft Project into React'
image: /blog/gantt-msp.png
imageAlt: 'Microsoft Project and Gantt planning illustration.'
socialImage: /blog/gantt-msp.png
outline: deep
date: 2026-12-06
publicationOrder: 4
dateModified: 2026-12-06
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

# Import Microsoft Project Files into a React Gantt Chart: XML, MPP, and Conversion Limits

[RevoGrid Gantt](/gantt) has an optional Microsoft Project adapter that imports Project XML and native MPP14 files into an editable JavaScript project model. It exports Microsoft Project XML. **Native MPP export is not supported**, and an import does not preserve every Microsoft Project field or scheduling setting.

This React workflow parses a file into a preview, displays conversion warnings, waits for **Apply**, and then opens the imported tasks in Gantt. After editing, it prepares XML from the current effective schedule and displays export warnings before download. This makes conversion losses visible before the application replaces a project or sends a file to somebody else.

## Try the workflow and inspect the companion

The [hosted Microsoft Project demo](https://demo.rv-grid.com/gantt-microsoft-project/react) runs conversion locally in the browser. Use its sample XML to inspect an import, edit the schedule, and export XML without setting up a backend.

The [React companion source](https://github.com/revolist/revogrid-docs/tree/main/examples/gantt-workflows/microsoft-project) adds an explicit import review and Apply/Cancel step. Its grid dependencies are pinned to RevoGrid `4.32.5`, Gantt/Pro `4.5.2`, and React `19.2.7`. The adapter integration is checked against the `v4.5.2` RevoGrid Pro source.

The converter is separate from the public Gantt trial package. The companion's [setup instructions](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/microsoft-project/README.md) use the optional adapter built from that release's licensed source; they do not assume a public trial package exists for it. Configure access according to the [Gantt installation guide](https://pro.rv-grid.com/guides/gantt/introduction/installation/).

## Know the format boundary before accepting a file

| Input or output       | Current support   | Application response                                |
| --------------------- | ----------------- | --------------------------------------------------- |
| Microsoft Project XML | Import and export | Review the mapped fields and warnings               |
| MPP14                 | Import only       | Review additional native-import losses              |
| MPP8, MPP9, MPP12     | Unsupported       | Show `unsupported-mpp-version`; ask for Project XML |
| Encrypted MPP         | Unsupported       | Show `encrypted-mpp-not-supported`                  |
| Native `.mpp` export  | Unsupported       | Offer XML export                                    |

The file importer inspects the compound-document signature for native MPP rather than relying only on `.mpp` in the filename. A browser `File` supplies both `text()` and `arrayBuffer()`. A custom file-like object needs binary access for MPP; XML-only adapters can supply `name` and `text()`.

An invalid native file produces `invalid-mpp`; invalid XML and an XML project without importable tasks have their own errors. Catch these errors and leave the current project intact. Do not silently interpret an unsupported file as an empty replacement project.

The [Microsoft Project format reference](https://pro.rv-grid.com/guides/gantt/features/microsoft-project/) documents this support matrix.

## Parse first, then let the user apply

Use the framework-neutral converter for a review step:

```ts
import { importMicrosoftProjectFile } from '@revolist/revogrid-gantt-msp';

const result = await importMicrosoftProjectFile(file, {
  projectId: 'machine-rollout',
  currency: 'EUR',
  timeZone: 'UTC',
});

// Store this in application preview state. Do not replace grid.source yet.
setPreview(result);
```

The result contains a `ProjectSnapshot` and structured warnings. Display the warnings beside task/dependency counts and an explicit Apply/Cancel choice. The complete React component also handles rejected files and prevents an older asynchronous parse from replacing a newer preview.

`GanttMspImportPlugin.importFile()` is useful when immediate application is wanted: it converts the file and applies the project. It is not a preview-only method. For the workflow in this article, the standalone converter gives the application control over when replacement happens.

On Apply, the companion passes the imported tasks through the React grid wrapper. It maps `progressPercent` to the task-row `percentDone` field and supplies `ganttDependencies`, `ganttCalendars`, `ganttResources`, `ganttAssignments`, and `ganttBaselines`. The project is mounted with a new React key when a replacement is accepted; ordinary renders retain its state.

See the complete [ImportProject.tsx](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/microsoft-project/src/ImportProject.tsx), including both review panels. The application owns the replacement decision, file retention, server authorization, and persistence. The converter owns format parsing and the supported mappings.

## Verify the sample before trying a customer file

The companion includes a small authored XML fixture. Its expected import result is:

| Check               | Expected result                                                                  |
| ------------------- | -------------------------------------------------------------------------------- |
| Tasks               | Four: rollout summary, Commission machine, Write handover notes, Ready milestone |
| Dependencies        | Two finish-to-start links                                                        |
| Calendars           | One generated Monday–Friday calendar                                             |
| Baselines           | The first baseline for the handover task                                         |
| Commission duration | 16 canonical hours                                                               |
| Commission progress | 50%                                                                              |
| Import warning      | `default-calendar-created`                                                       |

First preview the sample and cancel: no active project should be replaced. Preview it again and apply. Change **Commission machine** to **Commission line A**, then prepare and download XML. The exported task name should contain the edit. Reimport that XML to compare the supported fields.

This fixture demonstrates XML conversion. It is not evidence that every Microsoft Project MPP14 producer, every custom field, or a complex production schedule will round-trip correctly. Use representative customer files before making a migration commitment.

## Understand which fields survive

The current adapter has a narrower scope than the complete Microsoft Project model:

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

XML is therefore not a lossless workaround for resource or calendar preservation. Native MPP returns `unsupported-fields` for its intentional omissions, while XML warns that a default calendar was created. **The warning array is not a complete field-by-field compatibility report.** Consult the mapping table even when there are few warnings.

The adapter works with a date-based schedule mapping. Do not promise preservation of every original intraday timestamp, custom field, constraint, cost, scheduling option, or Microsoft Project calculation merely because tasks appear in the grid. Review the [scheduling compatibility guide](https://pro.rv-grid.com/guides/gantt/scheduling/compatibility/) separately from file-format support.

## Rebuild calendars and assignments before trusting a schedule

A synthetic Monday–Friday calendar may give different effective dates from a source project with holidays, night shifts, or separate resource calendars. The companion enables `excludeHolidaysFromDuration: true`, so the active calendar participates in scheduling after Apply.

For a real migration, collect the original calendar definitions separately, recreate them, assign their IDs to tasks/resources, and compare the recalculated schedule. Import or reconcile resources and assignments through application data rather than assuming they arrived from the Project file. Compare milestones, task durations, progress, dependency relationships, and the final project finish against the source.

The [working-calendar tutorial](/blog/javascript-gantt-working-calendars) shows inherited weeks and exceptions. [Resource leveling](/blog/javascript-gantt-resource-leveling) becomes meaningful only after the actual resources, capacities, and assignments are present.

## Export the effective schedule after editing

Keep the imported snapshot separate from the current runtime state. Exporting the original `result.project` after a user edits the grid would produce stale dates or names.

The companion finds the current `GanttPlugin` and gets its project collections. It uses a temporary `captureBaseline()` result to overlay effective scheduled dates, durations, and progress on those collections. This capture does not add a persisted baseline; it supplies canonical-hour values after scheduling and summary rollup.

<<< @/examples/gantt-workflows/microsoft-project/src/currentSchedule.ts

Then convert that current snapshot:

```ts
import { exportMicrosoftProjectXml } from '@revolist/revogrid-gantt-msp';

const current = await currentSchedule(grid);
const exported = exportMicrosoftProjectXml(current);

// Present exported.warnings before offering exported.xml for download.
setExported(exported);
```

XML export remaps task IDs to numeric Project UIDs when necessary. It does not export resources, assignments, non-default calendars, or dependency lag; only the first baseline is considered. The resulting XML should be validated in the target application before it becomes a contractual schedule or the sole backup of a project.

Use the complete JSON project snapshot for your application's own persistence. XML is an interchange format with an explicit mapping boundary. Server saves still need authorization, revision checks, and recovery for failed requests; local conversion does not implement those behaviors.

The [format reference and live demo](https://pro.rv-grid.com/guides/gantt/features/microsoft-project/), [React Gantt integration](/gantt/react-gantt-component), and [Gantt product page](/gantt) provide the next steps for trying the workflow with your data.
