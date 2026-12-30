# SSR (Server side rendering)

For an interactive data grid, the browser must load the Web Components runtime. RevoGrid also includes a hydrate app, which can generate static component HTML and CSS on a Node.js server. Import the hydrate app into your server code:

```js
import * as hydrate from '@revolist/revogrid/hydrate';
```

CommonJS applications can use the same server-rendering API:

```js
const hydrate = require('@revolist/revogrid/hydrate');
```

If you are using for example [Eleventy](https://www.11ty.dev/), you could now add a transform into `.eleventy.js` configuration file that takes content as an input and processes it using RevoGrid’s hydrate app:

```js
eleventyConfig.addTransform("hydrate", async(content, outputPath) => {
  if (process.env.ELEVENTY_ENV == "production") {
    if (outputPath.endsWith(".html")) {
      try {
        const results = await hydrate.renderToString(content, {
          clientHydrateAnnotations: true,
          removeScripts: false,
          removeUnusedStyles: false
        })
        return results.html
      } catch (error) {
        return error
      }
    }
  }
  return content
})
```

The transform prepares static HTML. Interactive features such as editing, keyboard navigation, filtering and virtualization still require the browser runtime. Test server output and browser hydration together, and pre-render the themes you need separately.

## Next.js and client-only grid mounting

For a Next.js App Router application, load the interactive grid in a client-only component. Marking a component with `'use client'` alone does not prevent Next.js from generating its initial HTML on the server. Keep the dynamic import in a client component and put the framework wrapper, browser-only plugin registration and other browser-dependent code in the imported module.

```tsx
// app/grid-panel.tsx
'use client';

import dynamic from 'next/dynamic';

const Grid = dynamic(() => import('./browser-grid'), {
  ssr: false,
  loading: () => <p>Loading grid…</p>,
});

export default Grid;
```

Use a default-exported grid component in `browser-grid.tsx` based on the [React installation guide](/guide/react/).

In a controlled Next.js 16.5.3 production test with published Core 4.35.0 and public Trial 4.13.4:

- A Vite production consumer exported a PDF, and Next.js with Webpack plus the client-only boundary supported the tested Pivot and PDF workflows in Chromium and WebKit.
- A directly server-rendered React grid reproduced a WebKit hydration error, avoided by the client-only boundary.
- Turbopack builds including the tested Trial PDF or Pivot modules encountered excessive build memory use. For this combination, use `next build --webpack` and test the resulting production bundle.

These are results for the tested versions and workflows, not a guarantee of support for every framework or module. Licensed Pro packages, different bundler versions and future releases require their own verification. A build passing is not enough: test the browser interaction and hydration warnings too.
