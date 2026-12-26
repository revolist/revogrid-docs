---
name: revogrid-technical-writing
description: "Write a RevoGrid developer blog tutorial, migration, engineering explanation or benchmark in VitePress. Use for blog drafts and substantial rewrites."
---

# technical writing

Start from the research brief or reconstruct it from supplied evidence. Read a neighboring post for repo conventions. For a full article use the sibling content-research, comparison-writing when relevant, human-editor, seo, ai-search and article-review instructions in that order around the draft. Respect a narrower requested output.

Open with a concrete decision, broken interaction or surprising observation and the answer. Follow one realistic row through the article. Give readers something they can try before a product pitch. Pick one primary form.

- Tutorial. State prerequisites, edition and dependencies. Show where code goes, what changes on screen and what to do when it fails. Distinguish application state, grid state and persisted server state.
- Engineering explanation. Trace the mechanism from user action to visible result. Show one boundary case, a cost and when to choose a simpler approach.
- Migration. Map one old operation to the new API, list lost behavior and custom work, then test parity and rollback.
- Benchmark. Define workload, build, hardware, browser, sample count, warm-up, variability, metric and raw data. Never imply that a specific run predicts other workloads.

Check imports, events and types against the installed package and matching docs. Name what MIT Core supplies, what requires a Pro license or trial and what the app implements. Never infer tier from a wrapper. Label excerpts and pseudocode. For complete recipes run a clean example and test a failure path. Never imply execution from source inspection.

End where the reader can verify the result. Link the exact demo, example or next guide. Keep the existing route and working demo hooks on updates. Hand unresolved checks to the reviewer outside the article.
