# Community edition functional comparison

This standalone fixture exercises published, MIT-licensed RevoGrid Core 4.35.0 and AG Grid Community 37.0.0 against separate copies of the same three-order dataset. It uses no Pro/Enterprise package or license. It does not measure performance, accessibility compliance, production migration, or commercial feature parity.

From this directory, in an isolated npm environment pointed at the public npm registry (not the parent repository’s private `@revolist` registry):

```sh
npm ci --registry=https://registry.npmjs.org/ --@revolist:registry=https://registry.npmjs.org/
npx playwright install chromium
npm test
```

To use an already installed compatible Chromium binary, set `CHROMIUM` to its absolute path. Port 4653 must be free. Vite builds a real production bundle and serves it on loopback; the browser is closed after the smoke.

Independent checks:

- AG Grid Community: edit order `o1` amount from 10 to 42 through its actual input; Ctrl+Z restores 10, Ctrl+Y restores 42. Assert on the record by ID.
- RevoGrid Core: select a 2 × 2 range with the keyboard; Ctrl+C places the exact tab-separated values on the browser clipboard; paste a new two-row block with Ctrl+V and assert source values plus untouched third row.
- Assert no browser console warnings/errors or page exceptions.

Observed on December 25, 2026 using Chromium 158.0.8127.0. These narrow checks establish functionality on those exact packages, not superiority of either grid.
