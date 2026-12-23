// Reusable fittings: [material, x0, y0, x1, y1, bottom, top], in feet.
export const chairs = (x0, x1, y0, y1, n) => Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / n)
  .flatMap(x => [['fabric', x - 0.7, y0 - 1.7, x + 0.7, y0 - 0.3, 0, 1.5], ['fabric', x - 0.7, y1 + 0.3, x + 0.7, y1 + 1.7, 0, 1.5]]);
export const shelves = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => (x1 - x0 > y1 - y0
  ? ['cabinet', x0 + (x1 - x0) * i / n, y0, x0 + (x1 - x0) * (i + 1) / n - 0.1, y1, 0, 4]
  : ['cabinet', x0, y0 + (y1 - y0) * i / n, x1, y0 + (y1 - y0) * (i + 1) / n - 0.1, 0, 4]));
export const cafe = (x, y) => [['wood', x - 1.6, y - 1.6, x + 1.6, y + 1.6, 2.3, 2.5], ['wood', x - 0.25, y - 0.25, x + 0.25, y + 0.25, 0, 2.3],
  ...[[-3, -0.7], [1.7, -0.7]].map(([a, b]) => ['fabric', x + a, y + b, x + a + 1.3, y + b + 1.4, 0, 1.5]),
  ...[[-0.7, -3], [-0.7, 1.7]].map(([a, b]) => ['fabric', x + a, y + b, x + a + 1.4, y + b + 1.3, 0, 1.5])];
export const plant = (x, y) => [['wood', x - 0.5, y - 0.5, x + 0.5, y + 0.5, 0, 1.2], ['plant', x - 0.9, y - 0.9, x + 0.9, y + 0.9, 1.2, 3]];

export const sofaSet = (x, y) => [['rug', x, y, x + 11, y + 11, 0.03, 0.08], ['sofa', x + 1.5, y + 0.6, x + 9.5, y + 3.6, 0, 1.4], ['sofa', x + 1.5, y + 0.6, x + 9.5, y + 1.5, 1.4, 2.6],
  ['wood', x + 3.4, y + 5, x + 7.6, y + 7.2, 0, 1.3], ['sofa', x + 1.4, y + 8.4, x + 4.1, y + 11, 0, 1.4], ['sofa', x + 6.9, y + 8.4, x + 9.6, y + 11, 0, 1.4]];
export const table = (x0, y0, x1, y1, n) => [['wood', x0, y0, x1, y1, 2.3, 2.5], ['wood', x0 + 1, (y0 + y1) / 2 - 0.4, x1 - 1, (y0 + y1) / 2 + 0.4, 0, 2.3], ...chairs(x0, x1, y0, y1, n)];
/** Shop floor: rows of shelves and display tables inside a rectangle. */
export function shopFloor(x0, y0, x1, y1) {
  const out = [...shelves(x0 + 0.4, y1 - 2.2, x1 - 0.4, y1 - 0.4, Math.max(2, Math.round((x1 - x0) / 5)))];
  let i = 0;
  for (let x = x0 + 5; x + 6 < x1; x += 12) for (let y = y0 + 6; y + 6 < y1 - 4; y += 9) out.push(i++ % 3 ? ['shelf', x, y, x + 6.5, y + 2.6, 0, 3.4] : ['white', x + 1, y - 0.6, x + 5.4, y + 3.4, 2.2, 2.5]);
  return out;
}
