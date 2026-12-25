// Reusable fittings: [material, x0, y0, x1, y1, bottom, top], in feet.
/** A dining chair on a 1.4 ft square; back: the side its back is on, as [dx, dy]. */
export function chair(x, y, [bx, by], s = 1.4) {
  const t = 0.16, legs = [0.05, s - 0.19].flatMap(a => [0.05, s - 0.19].map(b => ['dark', x + a, y + b, x + a + 0.14, y + b + 0.14, 0, 1.35]));
  const back = bx ? [bx < 0 ? x : x + s - t, y, bx < 0 ? x + t : x + s, y + s] : [x, by < 0 ? y : y + s - t, x + s, by < 0 ? y + t : y + s];
  return [['fabric', x, y, x + s, y + s, 1.35, 1.57], ['fabric', ...back, 1.57, 2.85], ...legs];
}
/** A bar stool. */
export const stool = (x, y, s = 1.2) => [['wood', x, y, x + s, y + s, 2.2, 2.4], ['dark', x + s / 2 - 0.1, y + s / 2 - 0.1, x + s / 2 + 0.1, y + s / 2 + 0.1, 0, 2.2], ['dark', x + 0.15, y + 0.15, x + s - 0.15, y + s - 0.15, 0, 0.08]];
/** Table top on four legs. */
export const legs = (x0, y0, x1, y1, mat = 'wood') => [[mat, x0, y0, x1, y1, 2.3, 2.46], ...[x0 + 0.12, x1 - 0.32].flatMap(a => [y0 + 0.12, y1 - 0.32].map(b => ['dark', a, b, a + 0.2, b + 0.2, 0, 2.3]))];
export const chairs = (x0, x1, y0, y1, n) => Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / n)
  .flatMap(x => [...chair(x - 0.7, y0 - 1.3, [0, -1]), ...chair(x - 0.7, y1 - 0.1, [0, 1])]);
export const shelves = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => (x1 - x0 > y1 - y0
  ? ['cabinet', x0 + (x1 - x0) * i / n, y0, x0 + (x1 - x0) * (i + 1) / n - 0.1, y1, 0, 4]
  : ['cabinet', x0, y0 + (y1 - y0) * i / n, x1, y0 + (y1 - y0) * (i + 1) / n - 0.1, 0, 4]));
export const cafe = (x, y) => [['wood', x - 1.4, y - 1.4, x + 1.4, y + 1.4, 2.3, 2.46], ['dark', x - 0.12, y - 0.12, x + 0.12, y + 0.12, 0, 2.3], ['dark', x - 0.8, y - 0.8, x + 0.8, y + 0.8, 0, 0.08],
  ...chair(x - 2.6, y - 0.7, [-1, 0]), ...chair(x + 1.2, y - 0.7, [1, 0]), ...chair(x - 0.7, y - 2.6, [0, -1]), ...chair(x - 0.7, y + 1.2, [0, 1])];
export const plant = (x, y) => [['wood', x - 0.5, y - 0.5, x + 0.5, y + 0.5, 0, 1.2], ['plant', x - 0.9, y - 0.9, x + 0.9, y + 0.9, 1.2, 3]];

export const sofaSet = (x, y) => [['rug', x, y, x + 11, y + 11, 0.03, 0.08], ['sofa', x + 1.5, y + 0.6, x + 9.5, y + 3.6, 0, 1.4], ['sofa', x + 1.5, y + 0.6, x + 9.5, y + 1.5, 1.4, 2.6],
  ['wood', x + 3.4, y + 5, x + 7.6, y + 7.2, 0, 1.3], ['sofa', x + 1.4, y + 8.4, x + 4.1, y + 11, 0, 1.4], ['sofa', x + 6.9, y + 8.4, x + 9.6, y + 11, 0, 1.4]];
export const table = (x0, y0, x1, y1, n) => [...legs(x0, y0, x1, y1), ...chairs(x0, x1, y0, y1, n)];
/** Shop floor: rows of shelves and display tables inside a rectangle. */
export function shopFloor(x0, y0, x1, y1) {
  const out = [...shelves(x0 + 0.4, y1 - 2.2, x1 - 0.4, y1 - 0.4, Math.max(2, Math.round((x1 - x0) / 5)))];
  let i = 0;
  for (let x = x0 + 5; x + 6 < x1; x += 12) for (let y = y0 + 6; y + 6 < y1 - 4; y += 9) out.push(i++ % 3 ? ['shelf', x, y, x + 6.5, y + 2.6, 0, 3.4] : ['white', x + 1, y - 0.6, x + 5.4, y + 3.4, 2.2, 2.5]);
  return out;
}

export const STALL = 9;                              // width of a parking place, in feet

/**
 * Parking on the open part of a parcel. lot: { ground: [outline], lawn: [outline], rows: [{ x0, x1, y0, y1, nose: 1 or -1, skip: [[from, to]] }] }.
 * turned: true for a row that runs along y: its x and y are swapped. x0 can be left out when lot.edge(y) gives the end of the row.
 * Each row is filled with stalls of 9 feet, except where it is skipped for a driveway.
 */
export function stalls({ rows, edge }) {
  return rows.flatMap(({ x0, x1, y0, y1, nose, skip = [], turned = false }) => {
    const out = [], from = x0 ?? Math.max(edge(y0), edge(y1));
    for (let x = x1 - STALL; x >= from; x -= STALL) if (!skip.some(([a, b]) => x < b && x + STALL > a)) out.push({ x0: x, y0, y1, nose, turned });
    return out;
  });
}

/** Seats of a terrace: four at each table and in each lounge, two at each stool pair of the kiosk. */
export const seats = ({ tables, lounges, stools }) => tables.length * 4 + lounges.length * 4 + stools;

/** A row of treadmills along x, facing up when `up`. */
const treadmills = (x0, x1, y, up) => Array.from({ length: Math.floor((x1 - x0) / 4) }, (_, i) => x0 + i * 4).map(x => [['dark', x, y, x + 2.7, y + 6, 0.2, 0.7], ['metal', x + 0.1, up ? y + 5.4 : y, x + 2.6, up ? y + 6 : y + 0.6, 0.2, 3.9], ['dark', x + 0.6, up ? y + 5.2 : y + 0.6, x + 2.1, up ? y + 5.4 : y + 0.8, 3.1, 4.2]]);
/** Squat racks with a bench and a loaded bar. */
const racks = (x0, x1, y) => Array.from({ length: Math.floor((x1 - x0) / 9) }, (_, i) => x0 + i * 9).map(x => [['rug', x, y, x + 8, y + 8, 0.03, 0.12], ...[1.2, 6.4].flatMap(u => [1, 4.6].map(v => ['metal', x + u, y + v, x + u + 0.35, y + v + 0.35, 0.1, 4.5])), ['accent', x + 3.3, y + 2, x + 4.7, y + 6.4, 0.7, 1.5],
  ['metal', x + 0.2, y + 2.6, x + 7.8, y + 2.75, 3.4, 3.55], ['dark', x + 0.3, y + 1.9, x + 0.7, y + 3.5, 2.7, 4.3], ['dark', x + 7.3, y + 1.9, x + 7.7, y + 3.5, 2.7, 4.3]]);
/** Weight benches with a row of dumbbells behind them. */
const benches = (x0, x1, y) => [[['dark', x0, y + 7, x1, y + 8.4, 0, 2.6], ['metal', x0, y + 6.9, x1, y + 8.5, 2.6, 2.75]], ...Array.from({ length: Math.floor((x1 - x0) / 5) }, (_, i) => x0 + 1 + i * 5).map(x => [['accent', x, y, x + 1.5, y + 4.6, 0.9, 1.5], ['dark', x + 0.4, y + 0.3, x + 1.1, y + 4.3, 0, 0.9]])];
const mats = (x0, x1, y) => Array.from({ length: Math.floor((x1 - x0) / 4.2) }, (_, i) => x0 + i * 4.2).map((x, i) => [[i % 2 ? 'accent' : 'cabinet', x, y, x + 2.4, y + 6, 0.02, 0.14]]);
const bikes = (x0, x1, y) => Array.from({ length: Math.floor((x1 - x0) / 3.4) }, (_, i) => x0 + i * 3.4).map(x => [['dark', x + 0.5, y, x + 1.1, y + 3.8, 0.2, 2.2], ['metal', x, y + 3.2, x + 1.6, y + 3.6, 2.2, 3.8], ['accent', x + 0.4, y + 0.4, x + 1.2, y + 1.4, 2.2, 3]]);
export const GYM = { treadmills, racks, benches, mats, bikes };
