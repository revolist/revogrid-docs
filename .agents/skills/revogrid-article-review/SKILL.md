---
name: revogrid-article-review
description: "Review a RevoGrid blog draft or publishing PR for correctness, reproducibility, natural writing, SEO and evidence. Produce a scored publish or revise decision."
---

# article review

Read the draft first without author notes. Answer what to choose, what must be built, how to verify success and what breaks. Record unclear passages. When authorized, have a fresh reader independently attempt the task. Otherwise label the check as self-review. Then compare with the sources.

Reproduce runnable code in the named framework and version. Exercise a normal path and a likely failure. Check the actual rendered page, links, demos, keyboard use, responsive layout and metadata. Verify edition and competing claims independently. Separate observed results, source review and pending work.

Score with a reason for each dimension. Technical accuracy 25, original contribution 20, practical usefulness 15, natural prose 15, search intent and SEO 10, quotable answers 5, fairness and credibility 5, relevant next step 5. Full credit requires concrete evidence, half means partial delivery, zero means missing or wrong. Never grant credit for imagined tests.

Block broken code, invented evidence, misleading comparisons and incorrect licensing regardless of total. Require at least 90/100 and completed applicable checks for publication. Mark missing checks pending. Return decision, component scores, evidence, defects by impact, smallest fix and retest. Re-score the revision. Keep publication and PR merge separate from review.

On rewrites, compare the source and draft side by side for lost measurements, controls, error paths, runnable assets and demo hooks. Flag a regression even if the score rises. Trace one reader task with an expected observation and an alternative explanation to rule out. A favorable writing score cannot override a failed task.

Retest the best earlier example alongside the revision. Keep both the original success assertion and the new failure test. For a versioned save verify the final version and values in both sessions. For timings ensure the harness or caller discards canceled samples in code, not just in prose. Preserve domain safety caveats, such as spreadsheet formula handling. Do not silently drop them to fit a length target.
