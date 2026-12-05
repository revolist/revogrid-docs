# RevoGrid product film

The standalone product film is a silent 34.7-second loop at 1920 × 688 and 60 fps. It illustrates the same six projects across Data Grid, Pivot, Charts, Gantt, Scheduler, and Kanban. The editable source draws each frame with Canvas, using the docs' Geist font and the existing sample portraits.

- `data.mjs` defines project records and aggregates shared with the homepage HTML showcase.
- `portfolio.mjs` loads the film’s sample portraits.
- `analysis-views.mjs` and `planning-views.mjs` draw the six surfaces and their interactions.
- `scene.mjs` draws the workspace and interpolates each project mark through the six layouts.
- `timeline.mjs` defines the view order and scene timings used in both formats.

The opening selects the budget column. Pivot summarizes it by status, Charts inspects one project's share, and Gantt links work to the launch milestone. The Scheduler moves a session while displaying overlapping events, and Kanban reorders a card within its lane.

## Export and review

Run these commands from the docs directory with Playwright, Chrome, and ffmpeg installed.

```sh
node scripts/product-film/render.mjs
node scripts/product-film/render.mjs --dark
```

Append `--stills` to capture review frames in `output/product-film/`. In the browser scene, `?render` disables the animation clock and `window.renderFrame(seconds)` seeks to an exact frame.

Each export produces a fast-start H.264 MP4 and a JPEG poster matching the opening frame. The renderer prints the hashed paths after each export. The homepage uses `hero.showcase` in `index.md` for the HTML version.
