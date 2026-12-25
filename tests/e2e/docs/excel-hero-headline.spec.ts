import { expect, test } from '@playwright/test';

const widths = [320, 390, 768, 1440];
const motions = ['no-preference', 'reduce'] as const;

for (const colorScheme of ['light', 'dark'] as const) {
  for (const reducedMotion of motions) {
    test.describe(`Excel landing hero (${colorScheme}, ${reducedMotion})`, () => {
      test.use({ colorScheme, reducedMotion });

      for (const width of widths) {
        test(`headline and animated decoration do not overlap at ${width}px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.emulateMedia({ colorScheme, reducedMotion });
          await page.goto('/excel-data-grid');
          if (colorScheme === 'dark') {
            await expect(page.locator('html')).toHaveClass(/\bdark\b/);
          } else {
            await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
          }
          const snap = page.locator('.excel-hero-title__snap');
          await expect(snap).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const motion = await snap.evaluate((element) => ({
            prefersReduced: matchMedia('(prefers-reduced-motion: reduce)')
              .matches,
            name: getComputedStyle(element).animationName,
            durationMs:
              parseFloat(getComputedStyle(element).animationDuration) * 1000,
          }));
          expect(motion.prefersReduced).toBe(reducedMotion === 'reduce');
          if (reducedMotion === 'reduce') {
            expect(motion.name === 'none' || motion.durationMs <= 0.01).toBe(
              true,
            );
          } else {
            expect(motion.name).toBe('excel-snap-pop');
            expect(motion.durationMs).toBeGreaterThan(0);
          }
          await snap.evaluate(async (element) => {
            await Promise.all(
              element.getAnimations().map((animation) => animation.finished),
            );
          });

          const geometry = await page
            .locator('.excel-hero')
            .evaluate((hero) => {
              const accent = hero.querySelector('.excel-hero-title__accent')!;
              const line = hero.querySelector('.excel-hero-title__line')!;
              const snap = hero.querySelector('.excel-hero-title__snap')!;
              const svg = snap.querySelector('svg')!;
              const frame = hero.querySelector('.excel-workbench-frame')!;
              const rangeRects = (node: Node) => {
                const range = document.createRange();
                range.selectNodeContents(node);
                return [...range.getClientRects()].filter(
                  (rect) => rect.width > 0 && rect.height > 0,
                );
              };
              const textRects = [
                ...rangeRects(accent),
                ...[...line.childNodes]
                  .filter((node) => node.nodeType === Node.TEXT_NODE)
                  .flatMap(rangeRects),
              ];
              const decorationRects = [
                snap.getBoundingClientRect(),
                svg.getBoundingClientRect(),
              ];
              const heroRect = hero.getBoundingClientRect();
              const frameRect = frame.getBoundingClientRect();
              const intersects = (a: DOMRect, b: DOMRect) =>
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
              const contained = (rect: DOMRect) =>
                rect.left >= heroRect.left - 1 &&
                rect.right <= heroRect.right + 1;
              return {
                overlap: decorationRects.some((decoration) =>
                  textRects.some((text) => intersects(text, decoration)),
                ),
                contained: [...textRects, ...decorationRects, frameRect].every(
                  contained,
                ),
                horizontalOverflow:
                  document.documentElement.scrollWidth >
                  document.documentElement.clientWidth + 1,
              };
            });

          expect(geometry).toEqual({
            overlap: false,
            contained: true,
            horizontalOverflow: false,
          });
        });
      }
    });
  }
}
