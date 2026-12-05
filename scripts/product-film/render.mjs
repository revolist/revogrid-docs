/** Deterministic frame rendering. Run from docs: node scripts/product-film/render.mjs */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
const root = fileURLToPath(new URL('./', import.meta.url));
const out = fileURLToPath(new URL('../../public/video/', import.meta.url));
const dark = process.argv.includes('--dark');
const themeName = dark ? 'dark' : 'light';
const prefix = `revogrid-product-film${dark ? '-dark' : ''}`;
const review = fileURLToPath(
  new URL('../../output/product-film/', import.meta.url),
);
const server = createServer(async (req, res) => {
  const pathname = req.url.split('?')[0];
  const font = pathname === '/fonts/geist-latin-wght-normal.woff2';
  const asset = /^\/assets\/[a-z]+\.webp$/.test(pathname);
  const module =
    /^\/(scene|timeline|drawing|portfolio|data|analysis-views|planning-views)\.mjs$/.test(
      pathname,
    );
  const file = font
    ? new URL('../../public' + pathname, import.meta.url)
    : root + (asset || module ? pathname.slice(1) : 'scene.html');
  const extension = file.toString().split('.').at(-1);
  const contentTypes = {
    woff2: 'font/woff2',
    webp: 'image/webp',
    mjs: 'text/javascript',
    html: 'text/html',
  };
  res.setHeader('Content-Type', contentTypes[extension]);
  res.end(await readFile(file));
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 688 },
    deviceScaleFactor: 1,
  });
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?render&theme=${themeName}`,
  );
  await page.waitForFunction(() => typeof window.renderFrame === 'function');
  const duration = await page.evaluate(() => window.filmDuration);
  await mkdir(out, { recursive: true });
  const frames = process.argv.includes('--stills');
  if (frames) {
    await mkdir(review, { recursive: true });
    for (const t of await page.evaluate(() => window.filmReviewTimes)) {
      await page.evaluate((t) => window.renderFrame(t), t);
      await page.screenshot({
        path: `${review}product-film-${themeName}-${t}.png`,
      });
    }
  } else {
    const encoder = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '60',
        '-i',
        'pipe:0',
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '17',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        'scale=out_color_matrix=bt709',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        `${out}${prefix}.mp4`,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const completed = once(encoder, 'close');
    await writeFrames(page, encoder.stdin, duration);
    encoder.stdin.end();
    const [code] = await completed;
    if (code !== 0) {
      throw new Error(`ffmpeg failed: ${code}`);
    }
    await page.evaluate(() => window.renderFrame(0));
    const poster = await page.screenshot({ type: 'jpeg', quality: 94 });
    const hash = createHash('sha256')
      .update(await readFile(`${out}${prefix}.mp4`))
      .digest('hex')
      .slice(0, 12);
    const basename = `${prefix}-${hash}`;
    await rename(`${out}${prefix}.mp4`, `${out}${basename}.mp4`);
    await writeFile(`${out}${basename}.jpg`, poster);
    console.log(
      `Set hero.film.${dark ? 'darkSrc' : 'src'} to /video/${basename}.mp4 and hero.film.${dark ? 'darkPoster' : 'poster'} to /video/${basename}.jpg`,
    );

    console.log('Exported 1920×688 / 60fps MP4 and poster.');
  }
} finally {
  await browser.close();
  server.close();
}

async function writeFrames(page, stdin, duration) {
  for (let frame = 0; frame < Math.round(duration * 60); frame++) {
    const data = await page.evaluate((t) => {
      window.renderFrame(t);
      return document
        .querySelector('canvas')
        .toDataURL('image/png')
        .split(',')[1];
    }, frame / 60);
    if (!stdin.write(Buffer.from(data, 'base64'))) {
      await once(stdin, 'drain');
    }
    if (frame % 120 === 0) {
      console.log(`Rendered ${frame / 60}s / ${duration}s`);
    }
  }
}
