import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) =>
  readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const article = read('blog/revogrid-ai-agent-benchmark.md');
const original = JSON.parse(
  read('public/blog/revogrid-ai-agent-benchmark.json'),
);

const { submissions, prompts, replay } = JSON.parse(
  read('public/blog/revogrid-ai-agent-benchmark-rerun.json'),
);

test('the rerun uses the original prompts and replays the same calls', () => {
  assert.deepEqual(prompts, original.prompts);
  const requests = original.submissions.flatMap((s) => s.mcp);
  const key = (call) => [call.tool, call.arguments];
  assert.deepEqual(replay.map(key), requests.map(key));
  assert.deepEqual(
    replay.map((call) => call.previous),
    requests.map((call) => call.outcome),
  );
  const hits = replay.filter((call) => call.count);
  assert.equal(hits.length, 42);
  assert.ok(hits.every((call) => call.versions.join() === '4.35.0'));
  assert.ok(article.includes('5 of 45 MCP calls'));
  assert.equal(requests.filter((call) => call.versions.length).length, 5);
  assert.deepEqual(
    [...new Set(requests.flatMap((call) => call.versions))],
    ['4.29.0'],
  );
});

test('published scores match both attempts in every benchmark cell', () => {
  assert.equal(submissions.length, 32);
  for (const [mode, label] of Object.entries({
    baseline: 'Task alone',
    mcp: 'MCP',
    skill: 'Skill',
    both: 'Skill and MCP',
  })) {
    const scores = [];
    for (const client of ['Codex', 'Copilot']) {
      for (const task of ['editing', 'csv']) {
        const pair = submissions.filter(
          (s) => s.client === client && s.task === task && s.mode === mode,
        );
        assert.deepEqual(pair.map((s) => s.run).sort(), [1, 2]);
        assert.ok(prompts[task + '-' + mode]);
        scores.push(pair.filter((s) => s.passed).length);
      }
    }
    const total = scores.reduce((sum, score) => sum + score, 0);
    const previous = original.submissions.filter(
      (s) => s.mode === mode && s.passed,
    ).length;
    assert.ok(article.includes(`| ${label} | ${previous}/8 | ${total}/8 |`));
    assert.ok(
      article.includes(
        `| ${label} | ${scores.map((n) => n + '/2').join(' | ')} | ${total}/8 |`,
      ),
    );
  }
});

test('each submission has its original hash and only MCP sessions contain lookups', () => {
  for (const item of [...original.submissions, ...submissions]) {
    assert.equal(
      createHash('sha256').update(item.source).digest('hex'),
      item.sha256,
    );
    assert.equal(item.passed, item.stage === 'complete');
    assert.equal(item.mcp.length > 0, ['both', 'mcp'].includes(item.mode));
  }
  assert.ok(original.submissions.every((s) => s.mcp.length <= 3));
  assert.deepEqual(
    submissions
      .filter((s) => s.mcp.length > 3)
      .map((s) => [s.client, s.task, s.mcp.length]),
    [['Copilot', 'csv', 4]],
  );
  const calls = submissions.flatMap((item) => item.mcp);
  const hits = calls.filter((call) => call.matches > 0);
  assert.ok(article.includes(`${hits.length} of ${calls.length} MCP calls`));
  assert.deepEqual(
    [...new Set(hits.flatMap((call) => call.versions))],
    ['4.35.0'],
  );
});

test('interactive examples use the actual first passing submissions named in the article', () => {
  for (const [client, task, mode] of [
    ['Codex', 'editing', 'mcp'],
    ['Copilot', 'csv', 'both'],
  ]) {
    const item = submissions.find(
      (s) =>
        s.client === client &&
        s.task === task &&
        s.mode === mode &&
        s.run === 1,
    );
    assert.ok(item.passed);
    assert.equal(read('blog/agent-benchmark/' + task + '.ts'), item.source);
  }
});

test('the production replay and fresh client scores match the live evidence', () => {
  const live = JSON.parse(
    read('public/blog/revogrid-ai-agent-benchmark-live.json'),
  );
  assert.equal(live.server, 'https://mcp.rv-grid.com');
  assert.deepEqual(live.prompts, prompts);
  const key = ({ tool, arguments: args }) => [tool, args];
  assert.deepEqual(live.replay.map(key), replay.map(key));
  const hits = live.replay.filter((call) => call.count);
  assert.equal(hits.length, 42);
  assert.ok(hits.every((call) => call.versions.join() === '4.35.0'));
  assert.equal(live.submissions.length, 32);
  const calls = live.submissions.flatMap((s) => s.mcp);
  const matches = calls.filter((call) => call.matches);
  assert.ok(
    article.includes(`${matches.length} of ${calls.length} fresh calls`),
  );
  for (const s of live.submissions) {
    assert.equal(createHash('sha256').update(s.source).digest('hex'), s.sha256);
    assert.equal(s.passed, s.stage === 'complete');
    assert.equal(s.mcp.length > 0, ['both', 'mcp'].includes(s.mode));
  }
  const table = article
    .split('### Live results by client and task')[1]
    .split('### Local rerun')[0];
  const previous = [original.submissions, submissions, live.submissions];
  const totals = previous.map((set) => set.filter((s) => s.passed).length);
  assert.ok(
    article.includes(`| Total | ${totals.map((n) => n + '/32').join(' | ')} |`),
  );
  for (const [mode, label] of Object.entries({
    baseline: 'Task alone',
    mcp: 'MCP',
    skill: 'Skill',
    both: 'Skill and MCP',
  })) {
    const rounds = previous.map(
      (set) => set.filter((s) => s.mode === mode && s.passed).length,
    );
    assert.ok(
      article.includes(
        `| ${label} | ${rounds.map((n) => n + '/8').join(' | ')} |`,
      ),
    );
    const scores = [];
    for (const client of ['Codex', 'Copilot']) {
      for (const task of ['editing', 'csv']) {
        const pair = live.submissions.filter(
          (s) => s.client === client && s.task === task && s.mode === mode,
        );
        assert.deepEqual(pair.map((s) => s.run).sort(), [1, 2]);
        scores.push(pair.filter((s) => s.passed).length);
      }
    }
    const total = scores.reduce((sum, score) => sum + score, 0);
    assert.ok(
      table.includes(
        `| ${label} | ${scores.map((n) => n + '/2').join(' | ')} | ${total}/8 |`,
      ),
    );
  }
});
