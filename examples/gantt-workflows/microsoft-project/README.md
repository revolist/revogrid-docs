# Microsoft Project import review in React

The [article](https://rv-grid.com/blog/react-gantt-microsoft-project-import) demonstrates preview → Apply/Cancel → task editing → XML export review. The [hosted example](https://demo.rv-grid.com/gantt-microsoft-project/react) is available without a local setup.

## Adapter availability

`@revolist/revogrid-gantt-msp` is an optional adapter in the licensed RevoGrid Pro source. It is not part of the public `@revolist/gantt-trial` package. This companion does not assume a separately published public adapter tarball.

Use licensed source access to build the adapter from the `v4.5.2` release tag. Keep the product packages in this example at their pinned 4.5.2 versions. The release source's manifest version can differ from its published product version because publication updates versions in CI.

From a separate checkout with access to the licensed source and its dependencies:

```sh
git clone --branch v4.5.2 --recurse-submodules https://github.com/revolist/revogrid-pro.git
cd revogrid-pro
pnpm install --frozen-lockfile
pnpm --filter @revolist/revogrid-gantt-msp... build
pnpm --filter @revolist/revogrid-gantt-msp pack --pack-destination ./msp-package
```

Copy the generated adapter `.tgz` into this example's `vendor` directory and name the copy `revolist-revogrid-gantt-msp.tgz`. The dependency in `package.json` intentionally points to that local artifact; the proprietary archive is not committed here. The exact source pin is the `v4.5.2` tag, not a guessed adapter registry version.

Configure your licensed registry access using the [installation guide](https://pro.rv-grid.com/guides/gantt/introduction/installation/), then run from this directory:

```sh
npm install
npm run typecheck
npm run build
npm run dev
```

Do not copy the parent example's trial `.npmrc` here. Keep tokens out of source control. The `overrides` keep the adapter on the same Gantt/Pro versions as the app.

## Expected workflow

1. Preview sample XML: four tasks, two dependencies, one default calendar, one first-baseline collection. Commission has 16 canonical hours and 50% progress.
2. Cancel import: the existing active project, if any, remains unchanged.
3. Preview again and apply. Rename Commission machine to Commission line A.
4. Prepare XML: review export warnings, then download. The file contains the edited task name.
5. Reimport exported XML and compare the supported fields. A native MPP export is not offered.

The sample is an authored XML fixture, not an MPP14 compatibility corpus. XML and native MPP both omit resources, assignments, original calendars and dependency lag in the current adapter. Native MPP also defaults progress to zero and omits notes. Never treat a short warning list as proof of a lossless conversion.

The example parses locally and stores state only in memory. `currentSchedule.ts` overlays effective scheduled values before export, avoiding stale original import data. The prepared download is a snapshot; prepare it again after further edits.
