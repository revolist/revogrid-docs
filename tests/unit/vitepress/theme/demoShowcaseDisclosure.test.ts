import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { featureTableGroups } from "../../../../pro/featureTableData";
import { getDemoPageConfig } from "../../../../.vitepress/theme/demoPageLayout";

test("Collaboration describes the local presence simulation and XLSX export only", () => {
  const config = getDemoPageConfig("excel");
  const source = readFileSync(
    new URL("../../../../demo/collaboration.md", import.meta.url),
    "utf8",
  );
  const description = source.match(/^description: (.+)$/m)?.[1] ?? "";
  assert.match(config.description, /simulated/i);
  assert.match(config.description, /no multi-user server/i);
  assert.match(description, /simulated/i);
  assert.match(description, /XLSX export/i);
  assert.doesNotMatch(description, /import/i);
  assert.doesNotMatch(config.description, /import/i);
  assert.ok(config.featureBadges.every(({ label }) => !/import/i.test(label)));
  assert.ok(config.featureBadges.some(({ label }) => label === "Excel export"));
  assert.ok(
    config.featureBadges.some(({ label }) => label === "Simulated presence"),
  );
  assert.match(config.primaryCtaUrl, /demo_id=excel/);
});

test("Dashboard description states its capabilities without depending on panel order", () => {
  const config = getDemoPageConfig("pivot-charts");
  assert.match(config.description, /synthetic dataset of over 20,000 sales lines/);
  assert.match(config.description, /linked charts and a Pivot report/);
  assert.doesNotMatch(config.description, /above|below/);
  assert.ok(config.featureBadges.some(({ label, source }) =>
    label === "Linked charts" && source === "PivotChartsPlugin.createChart",
  ));
  assert.match(config.primaryCtaUrl, /demo_id=pivot-charts/);
});

test("Feature table distinguishes simulated presence from conflict handling guidance", () => {
  const rows = featureTableGroups
    .flatMap(({ features }) => features)
    .filter(({ parent }) => parent === "Collaborative Editing");
  const demo = rows.find(({ demoUrl }) => demoUrl === "/demo/collaboration");
  assert.match(demo?.name ?? "", /simulated/i);
  assert.equal(
    rows.filter(({ demoUrl }) => demoUrl === "/demo/collaboration").length,
    1,
  );
  const conflict = rows.find(
    ({ name }) => name === "Shared edits and conflict handling",
  );
  assert.equal(conflict?.demoUrl, undefined);
  assert.equal(
    conflict?.link,
    "/blog/build-collaborative-datagrid#conflict-resolution-strategies",
  );
  const article = readFileSync(
    new URL("../../../../blog/build-collaborative-datagrid.md", import.meta.url),
    "utf8",
  );
  assert.match(article, /^## Conflict resolution strategies$/m);
});
