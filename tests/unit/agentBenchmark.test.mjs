import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) =>
  readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const article = read('blog/revogrid-ai-agent-benchmark.md');
const rounds = ['', '-rerun', '-live'].map((suffix) =>
  JSON.parse(
    read('public/blog/revogrid-ai-agent-benchmark' + suffix + '.json'),
  ),
);
const [original, local, live] = rounds;
const modes = {
  baseline: 'Task alone',
  mcp: 'MCP',
  skill: 'Skill',
  both: 'Skill and MCP',
};
const tasks = ['editing', 'csv'];
const calls = (round) => round.submissions.flatMap((s) => s.mcp);

test('all 48 submissions use the same prompts and only Codex', () => {
  for (const round of rounds) {
    assert.deepEqual(Object.keys(round.clients), ['Codex']);
    assert.deepEqual(round.prompts, original.prompts);
    assert.equal(round.submissions.length, 16);
    for (const s of round.submissions) {
      assert.equal(s.client, 'Codex');
      assert.ok(round.prompts[s.task + '-' + s.mode]);
      assert.equal(
        createHash('sha256').update(s.source).digest('hex'),
        s.sha256,
      );
      assert.equal(s.passed, s.stage === 'complete');
      assert.equal(s.mcp.length > 0, ['both', 'mcp'].includes(s.mode));
      assert.ok(s.mcp.length <= 3);
    }
  }
});

test('both rebuilt indexes answer the original Codex requests at 4.35.0', () => {
  assert.equal(live.server, 'https://mcp.rv-grid.com');
  const requests = calls(original);
  assert.equal(requests.length, 24);
  assert.deepEqual(
    requests.flatMap((c) => c.versions),
    Array(4).fill('4.29.0'),
  );
  assert.ok(article.includes('4 of 24 original Codex calls'));
  for (const round of [local, live]) {
    const key = ({ tool, arguments: args }) => [tool, args];
    assert.deepEqual(round.replay.map(key), requests.map(key));
    assert.deepEqual(
      round.replay.map((c) => c.previous),
      requests.map((c) => c.outcome),
    );
    for (const c of round.replay) {
      assert.equal(c.client, 'Codex');
      assert.ok(c.count > 0);
      assert.deepEqual(c.versions, ['4.35.0']);
    }
    const fresh = calls(round);
    assert.ok(
      fresh.every((c) => c.matches > 0 && c.versions.join() === '4.35.0'),
    );
    assert.ok(
      article.includes(
        `${fresh.length} of ${fresh.length} ${round === live ? 'live' : 'local'} calls`,
      ),
    );
  }
});

test('both tables count every attempt once for each resource setup', () => {
  const [summary, detail] = article.split('### Live results by task');
  for (const [mode, label] of Object.entries(modes)) {
    const totals = rounds.map((round) => {
      const scores = tasks.map((task) => {
        const pair = round.submissions.filter(
          (s) => s.mode === mode && s.task === task,
        );
        assert.deepEqual(pair.map((s) => s.run).sort(), [1, 2]);
        return pair.filter((s) => s.passed).length;
      });
      const total = scores[0] + scores[1];
      if (round === live) {
        assert.ok(
          detail.includes(
            `| ${label} | ${scores[0]}/2 | ${scores[1]}/2 | ${total}/4 |`,
          ),
        );
      }
      return total + '/4';
    });
    assert.ok(summary.includes(`| ${label} | ${totals.join(' | ')} |`));
  }
  const totals = rounds.map(
    (round) => round.submissions.filter((s) => s.passed).length + '/16',
  );
  assert.ok(summary.includes(`| Total | ${totals.join(' | ')} |`));
});

test('skill alone and skill with MCP both passed every recorded Codex attempt', () => {
  for (const round of rounds) {
    for (const mode of ['skill', 'both']) {
      const passed = round.submissions.filter(
        (s) => s.mode === mode && s.passed,
      );
      assert.equal(passed.length, 4);
    }
  }
});

test('demos use the first live combined answers and the replay shows the zero failure', () => {
  for (const task of tasks) {
    const first = live.submissions.find(
      (s) => s.task === task && s.mode === 'both' && s.run === 1,
    );
    assert.ok(first.passed);
    assert.equal(read('blog/agent-benchmark/' + task + '.ts'), first.source);
  }
  const failure = live.submissions.find(
    (s) => s.task === 'editing' && s.mode === 'baseline' && s.run === 1,
  );
  assert.equal(failure.stage, 'browser');
  assert.ok(article.includes(failure.error.trim()));
});

test('homepage benchmark summary matches final-round artifacts and retains scope', () => {
  const home = read('index.md');
  const section = home.split('\ncodingAgents:\n')[1].split('\nfeedback:')[0];
  const labels = {
    baseline: 'Task alone',
    skill: 'Agent Skills',
    mcp: 'MCP',
    both: 'Skills + MCP',
  };
  const results = [
    ...section.matchAll(/\{ label: (.+), score: '(\d+\/\d+)' \}/g),
  ];
  assert.deepEqual(
    results.map(([, label, score]) => [label, score]),
    Object.entries(labels).map(([mode, label]) => {
      const attempts = live.submissions.filter((s) => s.mode === mode);
      return [
        label,
        `${attempts.filter((s) => s.passed).length}/${attempts.length}`,
      ];
    }),
  );
  const submissions = rounds.reduce(
    (count, round) => count + round.submissions.length,
    0,
  );
  assert.ok(section.includes(`${submissions} Codex submissions across three rounds`));
  assert.ok(section.includes('RevoGrid Core 4.35.0'));
  assert.ok(section.includes('editing validation and CSV export'));
  assert.ok(
    section.includes(
      'AI agent benchmark — first-attempt passes in the final round',
    ),
  );
  assert.ok(section.includes('Results are specific to these two tasks.'));
  assert.ok(section.includes('link: /blog/revogrid-ai-agent-benchmark'));
  assert.ok(section.includes('link: /guide/ai-agents/'));
  assert.ok(section.includes('agentsLabel: Supported coding agents'));
});
