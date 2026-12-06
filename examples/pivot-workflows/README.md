# RevoGrid Pivot workflows

Runnable companions for the server-side SQL Pivot, Pivot calculations and headless Node articles.

## Install

Use Node 24.13 or later. Verification used Node 24.22.3, the official Pivot and Pro trials 4.5.2, Core 4.32.5 and Vite 8.3.5.

```sh
npm ci
npm run verify:sql
npm run calculations
npm run headless
npm run build
npm run dev
```

Open http://127.0.0.1:49315 for the SQL-backed grid. The other two commands run without a browser. `headless` writes CSV, XLSX, HTML and portable report JSON into the ignored `output/` directory.

The public `.npmrc` routes RevoGrid packages through https://trial.rv-grid.com. Aliases preserve the normal import names while installing the official evaluation packages. Trial restrictions remain enabled. Replace those aliases and registry settings for licensed use; never commit credentials.

## Files and ownership

- `sql-pivot.mjs`: application-owned SQLite fixture, bounded request validation and analytical response.
- `server.mjs`: local HTTP route and Vite development server; fixed synthetic tenant, no login.
- `client.js`: real `PivotPlugin`, `HttpPivotRemoteStore` and `PaginationPlugin` integration.
- `calculations.mjs`: application-prepared paired numerator/weight columns; actual Pivot formula, share, change and running-total calculations with independent numerical assertions.
- `headless.mjs`: actual controller execution, CSV/XLSX/HTML/report exports, source-limit refusal and recovery.
- `model-values.mjs`: small helpers for checking committed results and printing output. `process.stdout` is used because the trial package suppresses `console` methods.

The SQL example implements one fixed view: `region` rows, `quarter` columns and `sum(sales)` with ID `revenue`. Only a channel member filter is accepted. Identifiers are application constants and filter values are SQL parameters. The tenant is a separate trusted argument, never a request property. Production must obtain it from verified authentication.

The endpoint is intentionally bounded to 1,000 region members, 20 quarter members, row windows of 50 and column windows of 20. It reads a small member domain and aggregates requested coordinates inside one transaction. It is not a production warehouse query planner: hierarchy, subtotals, arbitrary sorts, HAVING, calculations, drillthrough and complete server export are unsupported and rejected. Do not infer scale claims from this fixture.

## Expected results

SQL first page: North 300/300/600, pinned totals 550/850/1,400. Second page changes the region to South while totals stay unchanged. Online filter: North 200/300/500, pinned totals 250/700/950. The other tenant's 9,999 and quarter 2099-Q9 must remain absent.

Calculations: North revenue 10 and share 0.04; South revenue 240 and share 0.96; weighted grand-total price 250/12. Quarter running totals are 190 and 250. Q2 change is (60−190)/190, approximately −0.6842105263. A null price with weight 100 must not alter the paired weighted average.

Headless: North sales/average 10/10; South 60/20; total 70/17.5. A 101-record replacement exceeds the 100-slot ceiling and retains the previous committed view, followed by successful recovery.

## Report-version verification

These executable examples use portable report V1 and actual published trial 4.5.2. Minimal V2 controller reports on public trials 4.5.1 and 4.5.2 failed during execution with `Cannot read properties of undefined (reading '2')`, both with and without strict aggregators. The source-documented `createPivotWeightedAverage` helper creates V2 local derived fields, so it is not used as a passing published-package recipe here. The tested V1 formula workflow computes the weighted value from application-prepared physical columns. No package code was modified, and no trial restriction was disabled.

The browser bundle builds with a large-chunk warning from the trial dependencies; this example makes no bundle-size or performance claim. Local SQL and package-backed Node assertions establish the results above. Chromium 158.0.8127.0 also verified the initial grid, clicked the native Next page button, selected Online, and checked row values and pinned totals after each action; no page errors occurred.
