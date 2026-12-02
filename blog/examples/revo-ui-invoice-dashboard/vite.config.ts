import { createRequire } from 'node:module';
import { defineConfig } from 'vite';

const require = createRequire(import.meta.url);
let hasPdfJs = false;
try {
  require.resolve('pdfjs-dist/build/pdf.mjs');
  hasPdfJs = true;
} catch {
  // PDF viewer support is optional.
}

export default defineConfig({
  // Serve the same build from a blog demo subdirectory or a standalone domain.
  base: './',
  build: {
    rollupOptions: { external: hasPdfJs ? [] : [/^pdfjs-dist(?:\/|$)/] },
  },
  resolve: { dedupe: ['react', 'react-dom'] },
});
