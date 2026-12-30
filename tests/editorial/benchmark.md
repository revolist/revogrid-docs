# Blog writing benchmark

26 December 2026. Scores assess the supplied text. No draft is approved for publication.

| Developer task | Original | Generic | Skills v1 | Skills v2 |
| --- | ---: | ---: | ---: | ---: |
| Compare editable React grids | 80 | 83 | **96** | 94 |
| Verify worker CSV export | 96 | 86 | 93 | **98** |
| Resolve a Next.js save conflict | 94 | 89 | **95** | **95** |
| Mean | 90.0 | 86.0 | 94.7 | 95.7 |

## What changed

- **React comparison.** The original has a useful adapter discussion but repeats the verdict. The generic version filters a different field from the one edited. V1 follows a hidden customer through rejection, retry and reload. V2 guards the field and isolates the confirmed state, but loses the in-flight lock and explicit merge on success. Both reviewers still preferred v1 for recovery.
- **CSV.** The original supplies ranges, a fixture and a harness. Generic retained the medians without enough information to reproduce them. V1 has an effective three-order parser test but drops the strongest measurements. The task reader ranked original above generic above v1 despite the writing score. V2 restores the fixture and timing boundaries and asks the reader to trace worker activity with a blocked-script control. Both reviewers preferred v2. The harness still needs to filter canceled runs and the rewrite omits the original spreadsheet formula caveat.
- **Next.js.** The original is the more complete implementation reference. The generic version explains reapply but stops before a final persistence check. V1 gives an explicit version-6 assertion but risks implying every remote change survives. V2 adds the payload, lost-response case and a deliberate overwrite choice. The task reader preferred v2. It should retain the two-tab version assertion and event wiring. Short sections interrupt the flow.

After v1, the writing and review skills gained an evidence inventory, negative controls and conflict recovery guidance. After v2, the review and comparison instructions gained explicit regression checks for the lost details above. These final edits have offline validation only. The table measures the two linked revisions, not a third generation.

## Executed checks and limits

The offline test executes the generated SQLite examples against disposable data, checking workspace, ID, stale version and retry. A separate Python CSV writer reproduces the published 5,397,865 bytes by length and digest using quoted headers, a UTF-8 BOM and no final CRLF. This verifies the fixture description against the recorded digest, not a worker run. Timing numbers in the drafts come from the source article. Verify browser execution, framework builds, rendered metadata, licensing and outbound links before reusing a draft.

## Repeat the experiment

Use [the docs snapshot](https://github.com/revolist/revogrid-docs/tree/1f536faecead03efeeb8f4a9744dcba857aff28a) for all inputs. Keep each complete original as a reference arm. The published pieces are longer than the generated briefs. Compare writers directly and use originals to detect lost value.

| Case | Input | Reader task |
| --- | --- | --- |
| 1 | [tanstack-table-vs-ag-grid-vs-revogrid](https://github.com/revolist/revogrid-docs/blob/1f536faecead03efeeb8f4a9744dcba857aff28a/blog/tanstack-table-vs-ag-grid-vs-revogrid.md) | Free editable UI or owned markup, followed by a failed save |
| 2 | [large-csv-export-web-worker](https://github.com/revolist/revogrid-docs/blob/1f536faecead03efeeb8f4a9744dcba857aff28a/blog/large-csv-export-web-worker.md) | Prove worker use and interpret the measured timings |
| 3 | [nextjs-editable-data-table](https://github.com/revolist/revogrid-docs/blob/1f536faecead03efeeb8f4a9744dcba857aff28a/blog/nextjs-editable-data-table.md) | Resolve two conflicting edits safely and verify the result |

Give each writer a fresh context and only the three input files. No browsing. Use one writer per arm across the three topics. For guided runs supply the seven local skill files at [v1](https://github.com/revolist/revogrid-docs/tree/f16d17a26615f86db34c555a60013e903fc5775a/.agents/skills) or [v2](https://github.com/revolist/revogrid-docs/tree/b45ebba62fb3ef12dceebe9e78ae8a2298736130/.agents/skills). Keep research notes separate. The second guided writer started with case 2.

> For each, write a standalone concise English RevoGrid blog article for developers addressing the same search intent, 550–850 words, title, meta description, useful technical example, relevant next step. Optimize for search, accuracy and a natural human voice. No external research.

The raw writer outputs are [plain](drafts/plain), [guided](drafts/guided) and [revised](drafts/revised) text fixtures, numbered by case. They are unpublished samples, not templates or reference implementations. Code and frontmatter vary in length. The word range was a writing target.

Give a separate reviewer only the candidates and rubric. Rotate A/B/C by case as plain/original/guided, guided/plain/original, original/guided/plain. The first reviewer scored all nine. A second reader independently ranked the same files against the tasks above. Labels were masked but article length and frontmatter can reveal provenance. The first reviewer then scored D with prior scores visible. This follow-up tests a targeted revision on familiar cases.

[Raw points](scores.json) are in order of technical accuracy (25), originality (20), utility (15), natural prose (15), search intent (10), quotability (5), fairness (5), next step (5). Report integer scores and a concrete reason for deductions. The offline check adds scores and averages across topics with equal weights.

One run per arm with the same default Codex agent family. No independent human panel, held-out set, controlled token or latency data, search rankings, citations or conversion measurements. Subjective scores are directional. Repeat on new articles and rotate reviewers before generalizing.
