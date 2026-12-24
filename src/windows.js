// Where interior walls may meet a facade. Every wall goes to the nearest pier between two windows. If the pier is too far,
// it goes to a mullion, the bar between two panes. If neither works, the wall runs straight and steps sideways close to the facade.
const HALF = 0.2, REACH = 3;                         // half a wall; how far a wall may move to a pier or a mullion
export const STEP = 1.1;                             // depth of the sideways step, from the facade

/** The bars that divide a wide window into panes of about five feet. */
export const mullions = (a, b) => (b - a > 6 ? Array.from({ length: Math.max(2, Math.round((b - a) / 5)) - 1 }, (_, i, n = Math.max(2, Math.round((b - a) / 5))) => a + (b - a) * (i + 1) / n) : []);

/** Windows of one face of a building at a level (from 0), as [start, end] along the wall. */
export function openings(face, i) {
  const length = face.to - face.from, n = Math.max(1, Math.round(length / face.bay)), w = length / n, k = w / face.bay;
  return Array.from({ length: n }, (_, j) => face.floor(i).windows.map(([a, b]) => [face.from + j * w + a * k, face.from + j * w + b * k])).flat();
}

/** Looks up the windows of a building: (floor, side, line, at) => [[start, end]], or null where there is no facade. line: across, at: along. */
export function windowsOf(faces) {
  const known = new Map();
  return (floor, side, line, at) => {
    const i = faces.findIndex(f => f.side === side && Math.abs(f.at - line) < 2.2 && at > f.from && at < f.to && floor > (f.base ?? 0) && floor <= (f.upto ?? Infinity));
    if (i < 0) return null;
    const key = `${i}-${floor}`;
    if (!known.has(key)) known.set(key, openings(faces[i], floor - 1));
    return known.get(key);
  };
}

/** Places where a wall can end: [start, end, isPier], from a list of windows: [start, end, its mullions when they are known]. */
export function stops(list) {
  if (!list) return null;
  const out = [];
  let at = -Infinity;
  for (const [a, b, bars = mullions(a, b)] of list) { out.push([at, a, true], ...bars.map(m => [m, m, false])); at = b; }
  return [...out, [at, Infinity, true]];
}
const nearest = ([a, b, pier], at) => (!pier ? a : b - a < 2 * HALF ? (a + b) / 2 : Math.min(b - HALF, Math.max(a + HALF, at)));
export const meets = (list, at) => !list || list.some(s => Math.abs(nearest(s, at) - at) < 0.12);
/** Every place within reach of a wall, with its cost: a pier beats a mullion unless it is much farther. */
export const choices = (list, at, lo = -Infinity, hi = Infinity, reach = REACH) => (list ?? []).map(s => { const p = nearest(s, at); return [p, Math.abs(p - at) + (s[2] ? 0 : 1.5)]; }).filter(([p]) => p >= lo && p <= hi && Math.abs(p - at) <= reach);
/** The best place for a wall between lo and hi. It stays where it is when nothing is within reach. */
export const settle = (list, at, lo, hi) => (list ? choices(list, at, lo, hi).sort((a, b) => a[1] - b[1])[0]?.[0] ?? at : at);

/** A wall that would end in the middle of a pane, with a step near the facade. Rectangles: [x0, y0, x1, y1]. */
export function bend(windows, floor, wall) {
  if (!windows) return [wall];
  const [x0, y0, x1, y1] = wall, alongY = y1 - y0 > x1 - x0;
  if (Math.min(x1 - x0, y1 - y0) > 1 || Math.max(x1 - x0, y1 - y0) < STEP + 1) return [wall];
  let [a, b] = alongY ? [y0, y1] : [x0, x1];
  const at = alongY ? (x0 + x1) / 2 : (y0 + y1) / 2, rect = (p0, q0, p1, q1) => (alongY ? [q0, p0, q1, p1] : [p0, q0, p1, q1]), out = [];
  for (const [side, line, low] of [[alongY ? 'S' : 'W', a, true], [alongY ? 'N' : 'E', b, false]]) {
    const list = stops(windows(floor, side, line, at));
    if (!list || meets(list, at)) continue;
    const to = choices(list, at, -Infinity, Infinity, 9).sort((p, q) => p[1] - q[1])[0]?.[0];
    if (to === undefined) continue;
    const turn = low ? a + STEP : b - STEP;
    out.push(rect(turn - HALF, Math.min(at, to) - HALF, turn + HALF, Math.max(at, to) + HALF), rect(low ? a : turn, to - HALF, low ? turn : b, to + HALF));
    if (low) a = turn; else b = turn;
  }
  return [alongY ? [x0, a, x1, b] : [a, y0, b, y1], ...out];
}
