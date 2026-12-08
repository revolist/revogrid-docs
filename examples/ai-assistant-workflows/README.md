# AI Assistant: reports and approved edits

Runnable companion to [Add an AI Assistant to RevoGrid](https://rv-grid.com/blog/revogrid-ai-assistant-approved-edits).

## Run

Use Node 24.13 or newer. From this directory:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5178. The local server supplies both Vite and the interpretation endpoints. A static `vite preview` server alone cannot provide those endpoints.

The starter pins RevoGrid 4.32.6 and Pro/Pivot trial 4.6.3. The `.npmrc` selects the public trial registry; the package aliases keep application imports identical to licensed product imports. Trial obfuscation affects bundle size and build time. Use licensed packages for production and performance measurements.

## Reproduce the workflow

1. In Orders, choose **Only Europe**. Visible orders are 101 and 103; source data is unchanged.
2. Choose **Set order 101 amount to 1500**. Cancel the preview; order 101 stays 1200.
3. Submit the same request and Apply. Order 101 becomes 1500; order 103 stays 2400.
4. In Report, choose **Show total amount by region**. Cancel keeps the Year columns. Submit again and Apply; Europe totals 300 and Asia 700, grand total 1000.
5. Ask for deleting all orders. Scripted mode returns unsupported without changing either example.

The two grids use independent fixtures. Editing Orders does not change Report. Reload restores both fixtures.

## Optional live interpretation

The default server recognizes only the exact suggestion strings. To accept other wording, export `OPENAI_API_KEY` and `AI_MODEL` on your server, then run `npm run dev`. The configured model must support Responses API structured outputs. Never put the key into `VITE_*` variables or frontend code.

`server/provider.mjs` is an optional OpenAI adapter, verified against the [Structured Outputs documentation](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses). No live provider calls are part of the reproducible test suite. Supply your own model, credentials, cost limits and language evaluation cases. You can replace this adapter with another provider while retaining `server/policy.mjs`.

Only the prompt is forwarded to the model. The fixed server catalog supports Europe filtering, editing order 101's amount between 0 and 10000, and a region sum report. Model output must pass application policy before becoming a RevoGrid response. The browser then validates against its installed owners and permissions; data and report changes wait for native approval.

## Verification

```sh
npm test
npm run build
```

Tests cover application policy, scope separation, unsupported requests, stable row identity, invalid amounts, injected properties, refusals and incomplete provider output. TypeScript checks the actual package APIs; Vite builds the browser app. Follow the workflow above to verify rendered approval behavior.

## Deployment boundary

This example binds to loopback and has no user login or database. It rejects foreign hosts and origins, bounds request size, and keeps edits local. Before exposing a service, integrate your authenticated session, tenant/report permissions, CSRF protection as applicable, rate limits and provider budgets. Persistent edits need an authorized versioned write action that rechecks data and permission at Apply. A successful interpretation request does not authorize or save a database change.

Built-in data actions are intended for compatible local grid ownership. A server page is not the whole dataset. Use application-owned prepared actions for remote writes, and authorized backend analytics for complete remote totals.

The example sets `readRows: false` and does not advertise `pivot.read`; it demonstrates report configuration and edit approval. Historical verification with trial 4.5.2 found an analytical-read error (`Cannot read properties of undefined (reading '2')`) while report configuration and rendering passed. That observation does not describe the currently pinned 4.6.3 build. Verify analytical reads with the package you deploy before enabling them.
