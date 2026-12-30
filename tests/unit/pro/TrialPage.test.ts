import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const trialPage = readFileSync(
  new URL('../../../pro/TrialPage.vue', import.meta.url),
  'utf8',
);
const frameworkExamples = readFileSync(
  new URL('../../../pro/trial-framework-examples.ts', import.meta.url),
  'utf8',
);
const trialRoute = readFileSync(
  new URL('../../../trial.md', import.meta.url),
  'utf8',
);
const trialRequestForm = readFileSync(
  new URL('../../../pro/TrialRequestForm.vue', import.meta.url),
  'utf8',
);

test('keeps immediate public trial access ahead of the optional contact form', () => {
  assert.match(
    trialPage,
    /<HomeHeroHeadline[\s\S]*?:active-index="trialProductIndex"[\s\S]*?heading-id="trial-title"/,
  );
  assert.doesNotMatch(trialPage, /Install Pro Trial|installation-npm-trial/);
  assert.match(
    trialPage,
    /<ProDocButton[\s\S]*?href="https:\/\/github\.com\/revolist\/revogrid-pro-trial"[\s\S]*?>\s*<FontAwesomeSvgIcon name="github" \/>\s*Clone Trial Starter\s*<\/ProDocButton>/,
  );
  assert.match(
    trialPage,
    /const registryCommand =\s*'npm config set "@revolist:registry=https:\/\/trial\.rv-grid\.com" --location=project'/,
  );
  assert.match(trialPage, /No signup or license key required\./);
  assert.ok(
    trialPage.indexOf('Clone Trial Starter') <
      trialPage.indexOf('<TrialRequestForm'),
  );
});

test('keeps contact optional without changing trial form submission ownership', () => {
  assert.match(
    trialPage,
    /Ask us about integration, architecture, or licensing\. This form is\s+optional\./,
  );
  assert.match(
    trialPage,
    /<TrialRequestForm[\s\S]*?request-type="trial"[\s\S]*?\/>/,
  );
  assert.doesNotMatch(trialPage, /private npm access/i);
  assert.doesNotMatch(trialPage, /we(?:’|')ll send (?:trial )?access details/i);
  assert.doesNotMatch(trialRoute, /private npm trial/i);
  assert.match(trialRoute, /immediately with public trial access/i);
  assert.match(trialRequestForm, /\? 'trial_contact_submit'/);
  assert.match(trialRequestForm, /demo_id: props\.demoId/);
  assert.doesNotMatch(
    trialRequestForm,
    /businessEmail.*analytics|analytics.*businessEmail/s,
  );
});

test('keeps query-aware package installation instructions on the public trial page', () => {
  assert.match(
    trialPage,
    /const query = new URLSearchParams\(window\.location\.search\)/,
  );
  assert.match(trialPage, /trialQuery\.value\.get\('product'\)/);
  assert.match(trialPage, /npm install @revolist\/revogrid/);
  assert.match(trialPage, /npm install @revolist\/rv-pro-trial/);
  assert.match(trialPage, /@revolist\/pivot-trial/);
  assert.match(trialPage, /@revolist\/kanban-trial/);
  assert.match(trialPage, /@revolist\/gantt-trial/);
  assert.match(trialPage, /@revolist\/scheduler-trial/);
  assert.match(
    trialPage,
    /commands: \[\.\.\.baseInstallCommands, 'npm install @revolist\/gantt-trial'\]/,
  );
  assert.match(trialPage, /v-model="activeProduct"/);
  assert.match(trialPage, /:tabs="setupTabs"/);
  assert.match(trialPage, /query\.get\('demo_id'\)/);
  assert.match(trialPage, /router\.go\(trialOptionHref\(product\)\)/);
  assert.match(trialPage, /query\.set\('demo_id', demoId\.value\)/);
  assert.match(
    trialPage,
    /query\.set\('experiment_variant', experimentVariant\.value\)/,
  );
  assert.match(trialPage, /trial_starter_click/);
  assert.match(
    trialPage,
    /trackTrialClick\('trial_starter_click', 'hero_starter'\)/,
  );
});

test('lets visitors copy the public setup commands without collecting command contents', () => {
  assert.match(trialPage, /\[registryCommand, \.\.\.option\.commands\]\.join/);
  assert.match(trialPage, /:on-copy="copySetup"/);
  assert.match(trialPage, /copyCommand\(tab\.code, 'setup'\)/);
  assert.match(trialPage, /navigator\.clipboard\.writeText\(command\)/);
  assert.match(
    trialPage,
    /trackSiteAnalytics\('trial_command_copy', \{ placement \}\)/,
  );
  assert.doesNotMatch(
    trialPage,
    /trackSiteAnalytics\(\s*'trial_command_copy',\s*\{[^}]*\bcommand\b/,
  );
});

test('uses the homepage trust strip directly after the trial hero', () => {
  assert.match(trialPage, /<HomeStatsTrust[^>]+Used by teams at/);
  const strip = trialPage.indexOf('<HomeStatsTrust');
  assert.ok(trialPage.indexOf('id="trial-install"') < strip);
  assert.ok(strip < trialPage.indexOf('aria-labelledby="trial-imports-title"'));
  assert.doesNotMatch(trialPage, /:metrics=/);
  assert.doesNotMatch(trialPage, /const metrics\s*=/);
  assert.doesNotMatch(
    trialPage,
    /typical access time|jsDelivr downloads \/ mo/,
  );
});

test('lists direct trial imports and distinguishes starter aliases', () => {
  for (const product of ['pivot', 'kanban', 'gantt', 'scheduler']) {
    assert.ok(trialPage.includes(`packageName: '@revolist/${product}-trial'`));
    assert.ok(trialPage.includes(`paidPackage: '@revolist/${product}'`));
  }
  assert.match(
    trialPage,
    /<li v-for="option in trialOptions"[^>]*>\s*{{ option.shortName }} <code>{{ option.packageName }}/,
  );
  assert.ok(trialPage.includes('@revolist/rv-pro-trial/styles.css'));
  assert.ok(trialPage.includes('starter uses npm aliases'));
});

test('provides an executable anonymous starter path and a verifiable Pro feature', () => {
  assert.match(
    trialPage,
    /git clone https:\/\/github\.com\/revolist\/revogrid-pro-trial\.git\ncd revogrid-pro-trial\ncorepack pnpm install --frozen-lockfile\ncorepack pnpm dev/,
  );
  assert.match(trialPage, /Run the starter locally/);
  assert.match(trialPage, /:code="starterCommand"/);
  assert.match(trialPage, /:tabs="trialFrameworkExamples"/);
  assert.match(
    frameworkExamples,
    /import \{ TreeDataPlugin \} from '@revolist\/rv-pro-trial'/,
  );
  assert.match(frameworkExamples, /plugins: \[TreeDataPlugin\]/);
  assert.match(
    frameworkExamples,
    /tree: \{ expandedRowIds: new Set\(\['project'\]\) \}/,
  );
  assert.match(
    trialPage,
    /Review<\/strong> row disappears on collapse and returns on\s+expand/,
  );
  assert.ok(
    trialPage.indexOf('Run the starter locally') <
      trialPage.indexOf('<TrialRequestForm'),
  );
  assert.ok(
    trialPage.indexOf('Run a Tree example in Vite') <
      trialPage.indexOf('<TrialRequestForm'),
  );
});
