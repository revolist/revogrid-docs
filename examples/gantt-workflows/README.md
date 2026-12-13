# Gantt resource leveling and working calendars

React examples for these articles:

- [Resource leveling](https://rv-grid.com/blog/javascript-gantt-resource-leveling)
- [Working calendars](https://rv-grid.com/blog/javascript-gantt-working-calendars)
- [Microsoft Project import](https://rv-grid.com/blog/react-gantt-microsoft-project-import) has a separate [licensed-source companion](./microsoft-project/README.md).

## Run

Use Node 22.22.3 or later.

```sh
npm ci
npm test
npm run build
npm run dev
```

The local `.npmrc` selects the public trial registry. No token is needed for these two examples. Product trials are pinned to 4.5.2; core and the React wrapper are pinned to 4.32.5. Trial code is for evaluation and is not a production performance baseline. Licensed deployments replace trial aliases and CSS paths according to the installation guide.

## Expected results

In **Resource leveling**, both tasks initially occupy July 13–14, 2026, assigning Sam at 200% against 100% capacity. Turn on **Auto-level**: Commission machine stays on July 13–14; handover notes move to July 15–16. Protect handover notes: the protected task stays on July 13–14 and Commission moves to July 15–16. Switch between **Tasks** and **Resources** to change the projection without changing assignments.

In **Working calendars**, a seven-hour task starts July 13 at 10:00 UTC. The support team's Monday provides five working hours; the remaining two finish July 14 at 11:00. Close Tuesday and the finish becomes July 15 at 11:00. The editor supports draft Save/Cancel and inheritance. The task is locked against direct editing to keep this fixture reproducible.

**Verify expected dates** calls the actual public Gantt scheduler and runs eight assertions. `npm test` executes the same fixture in Happy DOM. Browser rendering and editor interaction require an actual browser; a DOM simulation alone does not establish those behaviors.

All data stays in memory. Permissions, project revisions, persistence, and approval of a proposed schedule belong to the application.
