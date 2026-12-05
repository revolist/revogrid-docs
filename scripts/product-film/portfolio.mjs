import { rows } from './data.mjs';

export { rows, groups, total, average } from './data.mjs';
export const rowY = (i) => 277 + i * 58;
export const usd = (value) => '$' + String(value) + ',000';

const portraits = new Map(
  rows.map((row) => {
    const image = new Image();
    image.src = new URL(
      './assets/' + row.portrait + '.webp',
      import.meta.url,
    ).href;
    return [row.id, image];
  }),
);
export const portraitsReady = Promise.all(
  [...portraits.values()].map((image) => image.decode()),
);

export function avatar(c, row, x, y, radius = 15) {
  c.save();
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.clip();
  c.drawImage(
    portraits.get(row.id),
    x - radius,
    y - radius,
    radius * 2,
    radius * 2,
  );
  c.restore();
}
