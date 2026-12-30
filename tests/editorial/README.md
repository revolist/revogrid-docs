# RevoGrid blog contributor playbook

Use the repository skills for rv-grid.com articles. Agents with local skill discovery can invoke the names below. Otherwise open the linked files as instructions. No external package, token or account is required for drafting. Start with technical writing for a new post or article review for a PR.

- [revogrid-content-research](../../.agents/skills/revogrid-content-research/SKILL.md) — Plan or refresh a RevoGrid blog post from a developer question, search demand and evidence.
- [revogrid-technical-writing](../../.agents/skills/revogrid-technical-writing/SKILL.md) — Write a RevoGrid developer blog tutorial, migration, engineering explanation or benchmark in VitePress.
- [revogrid-human-editor](../../.agents/skills/revogrid-human-editor/SKILL.md) — Edit RevoGrid blog prose for natural English, an identifiable engineering voice and clarity without changing technical meaning..
- [revogrid-seo](../../.agents/skills/revogrid-seo/SKILL.md) — Review search intent, internal links, metadata and rendered indexing for RevoGrid VitePress blog articles.
- [revogrid-ai-search](../../.agents/skills/revogrid-ai-search/SKILL.md) — Improve the ability to quote and verify RevoGrid articles in AI search, then evaluate citations and recommendation accuracy..
- [revogrid-comparison-writing](../../.agents/skills/revogrid-comparison-writing/SKILL.md) — Compare RevoGrid with AG Grid, TanStack Table or another library, including alternatives, migration cost and buyer guides..
- [revogrid-article-review](../../.agents/skills/revogrid-article-review/SKILL.md) — Review a RevoGrid blog draft or publishing PR for correctness, reproducibility, natural writing, SEO and evidence.

## Code blocks

Use a fence that matches the language in each block. Show source code and JSON in their own fences. Put the command that runs the source or sends the request in a separate shell block, and name any file the reader needs to save. Wrap long shell commands at argument boundaries. Use a text fence for terminal output, file trees, and other plain-text examples. Preview syntax highlighting and copy the example to check that it still runs.

## Example assignments

> Refresh blog/large-csv-export-web-worker.md for a React developer with a filtered report. Preserve the route, demo, measured evidence and scope. Show how to verify the fallback. Identify any missing evidence outside the draft.

> Evaluate the editable React table comparison for a team deciding whether to own its markup. Use one task across all three libraries. Separate what the article demonstrates from new tests to run.

## Working agreement

1. Record a developer question, target URL, nearest competing page, intended outcome and claim ledger. Use columns for claim, permalink, version, evidence type and limitation.
2. Write, then edit. Keep a working list of artifacts readers must still be able to reach. Review the rendered page against the source, including headings, asset paths, canonical, mobile tables and the action after the article.
3. Attach a review to the PR with eight component scores, reproduction commands, observed results, pending checks, blocking defects and the retest. Use the review skill's 90-point threshold. A text score alone never qualifies an article for publication.
4. After release compare equivalent periods by URL and query. Record impressions, clicks, qualified demo starts and trial actions with denominators. For AI visibility keep dated prompt outcomes and exact cited URLs. State when evidence is unavailable.

## Offline checks

Run `python3 tests/editorial/check.py` from the repository root with Python 3.10+ and SQLite 3.35+. This checks local skill metadata, VitePress exclusion entries, scoring boundaries, draft structure, the conditional SQL updates and an independent CSV reference serialization. It does not build VitePress, run React, measure performance or verify external links.

[Benchmark results](benchmark.md) · [Upstream design notes](sources.md)
