import { build } from 'esbuild';
import { existsSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
for (const file of readdirSync('adapters')) {
  const name = file.split('.')[0];
  const requested = process.argv.slice(2);
  if (requested.length && !requested.includes(name)) continue;
  await build({
    entryPoints: ['adapters/' + file],
    bundle: true,
    outfile: 'dist/' + name + '.js',
    loader: {
      '.woff2': 'dataurl',
      '.woff': 'dataurl',
      '.ttf': 'dataurl',
      '.svg': 'dataurl',
      '.png': 'dataurl',
    },
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'error',
  });
  const css = existsSync('dist/' + name + '.css')
    ? '<link rel="stylesheet" href="' + name + '.css">'
    : '';
  writeFileSync(
    'dist/' + name + '.html',
    '<!doctype html><meta charset="utf-8">' +
      css +
      '<div id="grid" style="height:500px;width:700px"></div><div id="portal"></div><script src="' +
      name +
      '.js"></script>',
  );
}
