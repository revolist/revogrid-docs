import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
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
  assert.ok(config.featureBadges.some(({ label }) => label === "Excel export"));
  assert.ok(
    config.featureBadges.some(({ label }) => label === "Simulated presence"),
  );
  assert.match(config.primaryCtaUrl, /demo_id=excel/);
});

test("Dashboard description states its capabilities without depending on panel order", () => {
  const config = getDemoPageConfig("pivot-charts");
  assert.match(config.description, /20,000-row synthetic sales dataset/);
  assert.match(config.description, /linked charts and a Pivot report/);
  assert.doesNotMatch(config.description, /above|below/);
  assert.match(config.primaryCtaUrl, /demo_id=pivot-charts/);
});
